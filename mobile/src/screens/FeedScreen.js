import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Image,
    TextInput,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { feedAPI, checkInsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { Heart, MessageCircle, Flame, Send, Users, Compass, Zap } from 'lucide-react-native';

const FeedScreen = () => {
    const { user } = useAuth();
    const [feed, setFeed] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState('friends');

    const fetchFeed = useCallback(async () => {
        try {
            const api = activeTab === 'friends' ? feedAPI.get : feedAPI.discover;
            const res = await api({ limit: 20 });
            setFeed(res.data.data);
        } catch (error) {
            console.error('Failed to fetch feed');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [activeTab]);

    useEffect(() => {
        setLoading(true);
        fetchFeed();
    }, [fetchFeed]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchFeed();
    };

    const handleLike = async (checkInId) => {
        try {
            const res = await checkInsAPI.like(checkInId);
            setFeed(feed.map(item =>
                item._id === checkInId
                    ? { ...item, likes: res.data.data.likes, likeCount: res.data.data.likeCount }
                    : item
            ));
        } catch (error) {
            Alert.alert('Error', 'Failed to like');
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.textPrimary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <Text style={styles.title}>Feed</Text>

            {/* Tabs */}
            <View style={styles.tabs}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'friends' && styles.tabActive]}
                    onPress={() => setActiveTab('friends')}
                >
                    <Users color={activeTab === 'friends' ? colors.bgPrimary : colors.textMuted} size={16} />
                    <Text style={[styles.tabText, activeTab === 'friends' && styles.tabTextActive]}>Friends</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'discover' && styles.tabActive]}
                    onPress={() => setActiveTab('discover')}
                >
                    <Compass color={activeTab === 'discover' ? colors.bgPrimary : colors.textMuted} size={16} />
                    <Text style={[styles.tabText, activeTab === 'discover' && styles.tabTextActive]}>Discover</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.textPrimary} />
                }
            >
                {feed.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Users color={colors.textMuted} size={48} />
                        <Text style={styles.emptyTitle}>No activity yet</Text>
                        <Text style={styles.emptySubtext}>
                            {activeTab === 'friends' ? 'Add friends to see their check-ins' : 'No public check-ins yet'}
                        </Text>
                    </View>
                ) : (
                    feed.map((checkIn) => (
                        <FeedCard
                            key={checkIn._id}
                            checkIn={checkIn}
                            currentUserId={user?._id}
                            onLike={() => handleLike(checkIn._id)}
                        />
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

// Feed Card Component
const FeedCard = ({ checkIn, currentUserId, onLike }) => {
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [comments, setComments] = useState(checkIn.comments || []);
    const [submitting, setSubmitting] = useState(false);

    const isLiked = checkIn.likes?.includes(currentUserId);
    const likeCount = checkIn.likeCount || checkIn.likes?.length || 0;

    const formatTime = (date) => {
        const diff = Date.now() - new Date(date).getTime();
        const hours = Math.floor(diff / 3600000);
        if (hours < 1) return 'Just now';
        if (hours < 24) return `${hours}h ago`;
        return `${Math.floor(hours / 24)}d ago`;
    };

    const handleComment = async () => {
        if (!commentText.trim()) return;
        setSubmitting(true);
        try {
            const res = await checkInsAPI.comment(checkIn._id, commentText);
            setComments(res.data.data);
            setCommentText('');
        } catch (error) {
            Alert.alert('Error', 'Failed to comment');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <View style={styles.card}>
            {/* Header */}
            <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                    {checkIn.user?.profilePhoto ? (
                        <Image source={{ uri: checkIn.user.profilePhoto }} style={styles.avatarImage} />
                    ) : (
                        <Text style={styles.avatarText}>{checkIn.user?.name?.[0]}</Text>
                    )}
                </View>
                <View style={styles.cardHeaderInfo}>
                    <View style={styles.nameRow}>
                        <Text style={styles.userName}>{checkIn.user?.name}</Text>
                        {checkIn.streakAtCheckIn > 0 && (
                            <View style={styles.miniStreak}>
                                <Flame color={colors.streakOrange} size={10} />
                                <Text style={styles.miniStreakText}>{checkIn.streakAtCheckIn}</Text>
                            </View>
                        )}
                    </View>
                    <Text style={styles.ritualInfo}>{checkIn.ritual?.name} • {formatTime(checkIn.createdAt)}</Text>
                </View>
                <View style={styles.xpBadge}>
                    <Zap color={colors.xpBlue} size={10} />
                    <Text style={styles.xpText}>+25</Text>
                </View>
            </View>

            {/* Image */}
            <Image source={{ uri: checkIn.imageUrl }} style={styles.cardImage} resizeMode="cover" />

            {/* Note */}
            {checkIn.note && <Text style={styles.note}>{checkIn.note}</Text>}

            {/* Actions */}
            <View style={styles.cardActions}>
                <TouchableOpacity onPress={onLike} style={styles.actionButton}>
                    <Heart
                        color={isLiked ? colors.danger : colors.textMuted}
                        size={20}
                        fill={isLiked ? colors.danger : 'transparent'}
                    />
                    <Text style={[styles.actionText, isLiked && { color: colors.danger }]}>{likeCount}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setShowComments(!showComments)} style={styles.actionButton}>
                    <MessageCircle color={colors.textMuted} size={20} />
                    <Text style={styles.actionText}>{comments.length}</Text>
                </TouchableOpacity>
            </View>

            {/* Comments */}
            {showComments && (
                <View style={styles.commentsSection}>
                    {comments.map((comment, idx) => (
                        <View key={idx} style={styles.comment}>
                            <Text style={styles.commentUser}>{comment.user?.name}</Text>
                            <Text style={styles.commentText}>{comment.text}</Text>
                        </View>
                    ))}
                    <View style={styles.commentInput}>
                        <TextInput
                            style={styles.commentField}
                            placeholder="Add a comment..."
                            placeholderTextColor={colors.textMuted}
                            value={commentText}
                            onChangeText={setCommentText}
                        />
                        <TouchableOpacity onPress={handleComment} disabled={submitting}>
                            <Send color={colors.textPrimary} size={18} />
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bgPrimary },
    title: { fontSize: fontSize.xl, fontWeight: 'bold', color: colors.textPrimary, padding: spacing.md },

    tabs: { flexDirection: 'row', marginHorizontal: spacing.md, marginBottom: spacing.md, backgroundColor: colors.bgSecondary, borderRadius: borderRadius.md, padding: 4 },
    tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingVertical: spacing.sm, borderRadius: borderRadius.sm },
    tabActive: { backgroundColor: colors.textPrimary },
    tabText: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: '500' },
    tabTextActive: { color: colors.bgPrimary },

    emptyState: { alignItems: 'center', padding: spacing.xl * 2 },
    emptyTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary, marginTop: spacing.md },
    emptySubtext: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing.xs },

    card: { backgroundColor: colors.bgCard, margin: spacing.md, marginTop: 0, borderRadius: borderRadius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
    cardHeader: { flexDirection: 'row', alignItems: 'center', padding: spacing.md },
    avatar: { width: 40, height: 40, borderRadius: borderRadius.sm, backgroundColor: colors.bgSecondary, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
    avatarImage: { width: '100%', height: '100%' },
    avatarText: { fontSize: fontSize.md, fontWeight: 'bold', color: colors.textPrimary },
    cardHeaderInfo: { flex: 1, marginLeft: spacing.sm },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    userName: { fontSize: fontSize.sm, fontWeight: '600', color: colors.textPrimary },
    miniStreak: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    miniStreakText: { fontSize: fontSize.xs, color: colors.streakOrange },
    ritualInfo: { fontSize: fontSize.xs, color: colors.textMuted },
    xpBadge: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    xpText: { fontSize: fontSize.xs, color: colors.xpBlue },

    cardImage: { width: '100%', height: 250 },
    note: { padding: spacing.md, color: colors.textSecondary, fontSize: fontSize.sm },

    cardActions: { flexDirection: 'row', padding: spacing.md, gap: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
    actionButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    actionText: { fontSize: fontSize.sm, color: colors.textMuted },

    commentsSection: { padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
    comment: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.sm },
    commentUser: { fontSize: fontSize.xs, fontWeight: '600', color: colors.textPrimary },
    commentText: { fontSize: fontSize.xs, color: colors.textSecondary, flex: 1 },
    commentInput: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
    commentField: { flex: 1, backgroundColor: colors.bgSecondary, borderRadius: borderRadius.sm, padding: spacing.sm, color: colors.textPrimary, fontSize: fontSize.sm },
});

export default FeedScreen;
