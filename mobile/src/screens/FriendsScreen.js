import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    TextInput,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { friendsAPI, userAPI } from '../services/api';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { Search, UserPlus, UserMinus, Check, X, Clock, Users } from 'lucide-react-native';

const FriendsScreen = () => {
    const [activeTab, setActiveTab] = useState('friends');
    const [friends, setFriends] = useState([]);
    const [requests, setRequests] = useState([]);
    const [sent, setSent] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            const [friendsRes, requestsRes, sentRes] = await Promise.all([
                friendsAPI.getAll(),
                friendsAPI.getRequests(),
                friendsAPI.getSent()
            ]);
            setFriends(friendsRes.data.data);
            setRequests(requestsRes.data.data);
            setSent(sentRes.data.data);
        } catch (error) {
            console.error('Failed to fetch friends');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery.length >= 2) searchUsers();
            else setSearchResults([]);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const searchUsers = async () => {
        setSearching(true);
        try {
            const res = await userAPI.searchUsers(searchQuery);
            const excluded = [
                ...friends.map(f => f._id),
                ...sent.map(s => s.recipient._id),
                ...requests.map(r => r.requester._id)
            ];
            setSearchResults(res.data.data.filter(u => !excluded.includes(u._id)));
        } catch (error) {
            console.error('Search failed');
        } finally {
            setSearching(false);
        }
    };

    const handleSendRequest = async (userId) => {
        try {
            await friendsAPI.sendRequest(userId);
            setSearchResults(searchResults.filter(u => u._id !== userId));
            Alert.alert('Success', 'Friend request sent!');
            fetchData();
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed');
        }
    };

    const handleAccept = async (requestId) => {
        try {
            await friendsAPI.acceptRequest(requestId);
            Alert.alert('Success', 'Friend added!');
            fetchData();
        } catch (error) {
            Alert.alert('Error', 'Failed to accept');
        }
    };

    const handleReject = async (requestId) => {
        try {
            await friendsAPI.rejectRequest(requestId);
            setRequests(requests.filter(r => r._id !== requestId));
        } catch (error) {
            Alert.alert('Error', 'Failed to reject');
        }
    };

    const handleRemove = async (friendId) => {
        Alert.alert('Remove Friend', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Remove',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await friendsAPI.removeFriend(friendId);
                        setFriends(friends.filter(f => f._id !== friendId));
                    } catch (error) {
                        Alert.alert('Error', 'Failed to remove');
                    }
                }
            }
        ]);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.textPrimary} />
            </View>
        );
    }

    const getCurrentList = () => {
        switch (activeTab) {
            case 'friends': return friends;
            case 'requests': return requests;
            case 'sent': return sent;
            default: return [];
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Friends</Text>

            {/* Search */}
            <View style={styles.searchContainer}>
                <Search color={colors.textMuted} size={18} style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search users..."
                    placeholderTextColor={colors.textMuted}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                {searching && <ActivityIndicator size="small" color={colors.textMuted} />}
            </View>

            {/* Search Results */}
            {searchResults.length > 0 && (
                <View style={styles.searchResults}>
                    {searchResults.map(user => (
                        <View key={user._id} style={styles.userCard}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>{user.name?.[0]}</Text>
                            </View>
                            <View style={styles.userInfo}>
                                <Text style={styles.userName}>{user.name}</Text>
                                <Text style={styles.userHandle}>@{user.username}</Text>
                            </View>
                            <TouchableOpacity style={styles.addButton} onPress={() => handleSendRequest(user._id)}>
                                <UserPlus color={colors.bgPrimary} size={16} />
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>
            )}

            {/* Tabs */}
            <View style={styles.tabs}>
                {[
                    { id: 'friends', label: 'Friends', count: friends.length },
                    { id: 'requests', label: 'Requests', count: requests.length },
                    { id: 'sent', label: 'Sent', count: sent.length }
                ].map(({ id, label, count }) => (
                    <TouchableOpacity
                        key={id}
                        style={[styles.tab, activeTab === id && styles.tabActive]}
                        onPress={() => setActiveTab(id)}
                    >
                        <Text style={[styles.tabText, activeTab === id && styles.tabTextActive]}>{label}</Text>
                        {count > 0 && (
                            <View style={[styles.badge, activeTab === id && styles.badgeActive]}>
                                <Text style={styles.badgeText}>{count}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {getCurrentList().length === 0 ? (
                    <View style={styles.emptyState}>
                        <Users color={colors.textMuted} size={48} />
                        <Text style={styles.emptyTitle}>
                            {activeTab === 'friends' ? 'No friends yet' : activeTab === 'requests' ? 'No requests' : 'No sent requests'}
                        </Text>
                    </View>
                ) : (
                    getCurrentList().map(item => {
                        const user = activeTab === 'requests' ? item.requester : activeTab === 'sent' ? item.recipient : item;
                        return (
                            <View key={item._id} style={styles.userCard}>
                                <View style={styles.avatar}>
                                    <Text style={styles.avatarText}>{user.name?.[0]}</Text>
                                </View>
                                <View style={styles.userInfo}>
                                    <Text style={styles.userName}>{user.name}</Text>
                                    <Text style={styles.userHandle}>@{user.username}</Text>
                                </View>
                                {activeTab === 'friends' && (
                                    <TouchableOpacity onPress={() => handleRemove(item._id)}>
                                        <UserMinus color={colors.danger} size={18} />
                                    </TouchableOpacity>
                                )}
                                {activeTab === 'requests' && (
                                    <View style={styles.requestActions}>
                                        <TouchableOpacity style={styles.acceptBtn} onPress={() => handleAccept(item._id)}>
                                            <Check color={colors.success} size={18} />
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReject(item._id)}>
                                            <X color={colors.danger} size={18} />
                                        </TouchableOpacity>
                                    </View>
                                )}
                                {activeTab === 'sent' && (
                                    <View style={styles.pendingBadge}>
                                        <Clock color={colors.textMuted} size={14} />
                                        <Text style={styles.pendingText}>Pending</Text>
                                    </View>
                                )}
                            </View>
                        );
                    })
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bgPrimary },
    title: { fontSize: fontSize.xl, fontWeight: 'bold', color: colors.textPrimary, padding: spacing.md },

    searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgSecondary, marginHorizontal: spacing.md, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, marginBottom: spacing.md },
    searchIcon: { marginRight: spacing.sm },
    searchInput: { flex: 1, height: 44, color: colors.textPrimary, fontSize: fontSize.md },

    searchResults: { backgroundColor: colors.bgCard, marginHorizontal: spacing.md, borderRadius: borderRadius.md, marginBottom: spacing.md },

    tabs: { flexDirection: 'row', marginHorizontal: spacing.md, marginBottom: spacing.md, backgroundColor: colors.bgSecondary, borderRadius: borderRadius.md, padding: 4 },
    tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingVertical: spacing.sm, borderRadius: borderRadius.sm },
    tabActive: { backgroundColor: colors.textPrimary },
    tabText: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: '500' },
    tabTextActive: { color: colors.bgPrimary },
    badge: { backgroundColor: colors.border, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
    badgeActive: { backgroundColor: 'rgba(0,0,0,0.2)' },
    badgeText: { fontSize: fontSize.xs, color: colors.textPrimary },

    emptyState: { alignItems: 'center', padding: spacing.xl * 2 },
    emptyTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary, marginTop: spacing.md },

    userCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, marginHorizontal: spacing.md, backgroundColor: colors.bgCard, borderRadius: borderRadius.md, marginBottom: spacing.sm },
    avatar: { width: 44, height: 44, borderRadius: borderRadius.sm, backgroundColor: colors.bgSecondary, justifyContent: 'center', alignItems: 'center' },
    avatarText: { fontSize: fontSize.md, fontWeight: 'bold', color: colors.textPrimary },
    userInfo: { flex: 1, marginLeft: spacing.md },
    userName: { fontSize: fontSize.md, fontWeight: '500', color: colors.textPrimary },
    userHandle: { fontSize: fontSize.xs, color: colors.textMuted },
    addButton: { backgroundColor: colors.textPrimary, width: 36, height: 36, borderRadius: borderRadius.sm, justifyContent: 'center', alignItems: 'center' },

    requestActions: { flexDirection: 'row', gap: spacing.sm },
    acceptBtn: { padding: spacing.sm, backgroundColor: 'rgba(34, 197, 94, 0.2)', borderRadius: borderRadius.sm },
    rejectBtn: { padding: spacing.sm, backgroundColor: 'rgba(239, 68, 68, 0.2)', borderRadius: borderRadius.sm },
    pendingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    pendingText: { fontSize: fontSize.xs, color: colors.textMuted },
});

export default FriendsScreen;
