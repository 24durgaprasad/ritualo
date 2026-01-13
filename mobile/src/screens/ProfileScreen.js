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
    Image,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { userAPI, ritualsAPI, checkInsAPI } from '../services/api';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { User, Camera, Edit2, Save, X, Flame, Target, LogOut, Calendar } from 'lucide-react-native';

const ProfileScreen = () => {
    const { user, logout, updateUser } = useAuth();
    const [rituals, setRituals] = useState([]);
    const [checkIns, setCheckIns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editData, setEditData] = useState({ name: '', bio: '' });

    const fetchProfile = useCallback(async () => {
        try {
            const [ritualsRes, checkInsRes] = await Promise.all([
                ritualsAPI.getAll(true),
                checkInsAPI.getAll({ limit: 9 })
            ]);
            setRituals(ritualsRes.data.data);
            setCheckIns(checkInsRes.data.data);
            setEditData({ name: user?.name || '', bio: user?.bio || '' });
        } catch (error) {
            console.error('Failed to fetch profile');
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handlePhotoChange = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please allow access to photos');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            try {
                const res = await userAPI.updatePhoto(result.assets[0].uri);
                updateUser(res.data.data);
                Alert.alert('Success', 'Photo updated!');
            } catch (error) {
                Alert.alert('Error', 'Failed to update photo');
            }
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await userAPI.updateProfile(editData);
            updateUser(res.data.data);
            setEditing(false);
            Alert.alert('Success', 'Profile updated!');
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed');
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: logout }
        ]);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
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
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Profile Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.avatarContainer} onPress={handlePhotoChange}>
                        <View style={styles.avatar}>
                            {user?.profilePhoto ? (
                                <Image source={{ uri: user.profilePhoto }} style={styles.avatarImage} />
                            ) : (
                                <User color={colors.textPrimary} size={48} />
                            )}
                        </View>
                        <View style={styles.cameraButton}>
                            <Camera color={colors.textPrimary} size={14} />
                        </View>
                    </TouchableOpacity>

                    <View style={styles.profileInfo}>
                        {editing ? (
                            <TextInput
                                style={styles.nameInput}
                                value={editData.name}
                                onChangeText={(text) => setEditData({ ...editData, name: text })}
                                placeholder="Your name"
                                placeholderTextColor={colors.textMuted}
                            />
                        ) : (
                            <Text style={styles.profileName}>{user?.name}</Text>
                        )}
                        <Text style={styles.profileHandle}>@{user?.username}</Text>
                    </View>

                    <View style={styles.headerActions}>
                        {editing ? (
                            <>
                                <TouchableOpacity onPress={() => setEditing(false)} style={styles.iconButton}>
                                    <X color={colors.textMuted} size={20} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleSave} style={styles.saveButton} disabled={saving}>
                                    {saving ? (
                                        <ActivityIndicator size="small" color={colors.bgPrimary} />
                                    ) : (
                                        <>
                                            <Save color={colors.bgPrimary} size={16} />
                                            <Text style={styles.saveButtonText}>Save</Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            </>
                        ) : (
                            <>
                                <TouchableOpacity onPress={() => setEditing(true)} style={styles.editButton}>
                                    <Edit2 color={colors.textPrimary} size={16} />
                                    <Text style={styles.editButtonText}>Edit</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleLogout} style={styles.iconButton}>
                                    <LogOut color={colors.danger} size={20} />
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>

                {/* Bio */}
                <View style={styles.bioSection}>
                    {editing ? (
                        <TextInput
                            style={styles.bioInput}
                            value={editData.bio}
                            onChangeText={(text) => setEditData({ ...editData, bio: text })}
                            placeholder="Add a bio..."
                            placeholderTextColor={colors.textMuted}
                            multiline
                            maxLength={200}
                        />
                    ) : (
                        <Text style={styles.bioText}>
                            {user?.bio || 'No bio yet'}
                        </Text>
                    )}
                </View>

                {/* Stats */}
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Flame color={colors.streakOrange} size={20} />
                        <Text style={styles.statValue}>{user?.totalStreakCount || 0}</Text>
                        <Text style={styles.statLabel}>Streak</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Target color={colors.xpBlue} size={20} />
                        <Text style={styles.statValue}>{user?.activeRitualsCount || rituals.length}</Text>
                        <Text style={styles.statLabel}>Quests</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Calendar color={colors.textMuted} size={20} />
                        <Text style={styles.statValue}>{formatDate(user?.createdAt)}</Text>
                        <Text style={styles.statLabel}>Joined</Text>
                    </View>
                </View>

                {/* Active Rituals */}
                {rituals.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Active Quests</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {rituals.map(ritual => (
                                <View key={ritual._id} style={styles.ritualPill}>
                                    <Text style={styles.ritualEmoji}>{ritual.icon}</Text>
                                    <Text style={styles.ritualName}>{ritual.name}</Text>
                                    {ritual.currentStreak > 0 && (
                                        <View style={styles.miniStreak}>
                                            <Flame color={colors.streakOrange} size={10} />
                                            <Text style={styles.miniStreakText}>{ritual.currentStreak}</Text>
                                        </View>
                                    )}
                                </View>
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* Recent Check-ins */}
                {checkIns.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Recent Check-ins</Text>
                        <View style={styles.checkInsGrid}>
                            {checkIns.map(checkIn => (
                                <View key={checkIn._id} style={styles.checkInThumb}>
                                    <Image source={{ uri: checkIn.imageUrl }} style={styles.checkInImage} />
                                </View>
                            ))}
                        </View>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bgPrimary },

    header: { flexDirection: 'row', alignItems: 'center', padding: spacing.md },
    avatarContainer: { position: 'relative' },
    avatar: { width: 80, height: 80, borderRadius: borderRadius.lg, backgroundColor: colors.bgSecondary, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
    avatarImage: { width: '100%', height: '100%' },
    cameraButton: { position: 'absolute', bottom: 0, right: 0, backgroundColor: colors.bgCard, padding: 6, borderRadius: borderRadius.full, borderWidth: 2, borderColor: colors.bgPrimary },
    profileInfo: { flex: 1, marginLeft: spacing.md },
    profileName: { fontSize: fontSize.lg, fontWeight: 'bold', color: colors.textPrimary },
    profileHandle: { fontSize: fontSize.sm, color: colors.textMuted },
    nameInput: { fontSize: fontSize.lg, fontWeight: 'bold', color: colors.textPrimary, backgroundColor: colors.bgSecondary, borderRadius: borderRadius.sm, padding: spacing.sm },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    iconButton: { padding: spacing.sm },
    editButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.bgSecondary, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.sm },
    editButtonText: { color: colors.textPrimary, fontSize: fontSize.sm },
    saveButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.textPrimary, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.sm },
    saveButtonText: { color: colors.bgPrimary, fontSize: fontSize.sm, fontWeight: '500' },

    bioSection: { paddingHorizontal: spacing.md, marginBottom: spacing.md },
    bioText: { color: colors.textSecondary, fontSize: fontSize.sm },
    bioInput: { backgroundColor: colors.bgSecondary, borderRadius: borderRadius.md, padding: spacing.md, color: colors.textPrimary, fontSize: fontSize.sm, minHeight: 60, textAlignVertical: 'top' },

    statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: colors.bgCard, marginHorizontal: spacing.md, padding: spacing.md, borderRadius: borderRadius.lg, marginBottom: spacing.md },
    statItem: { alignItems: 'center' },
    statValue: { fontSize: fontSize.lg, fontWeight: 'bold', color: colors.textPrimary, marginTop: spacing.xs },
    statLabel: { fontSize: fontSize.xs, color: colors.textMuted },

    section: { paddingHorizontal: spacing.md, marginBottom: spacing.md },
    sectionTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.sm },
    ritualPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgCard, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.md, marginRight: spacing.sm },
    ritualEmoji: { fontSize: 16 },
    ritualName: { fontSize: fontSize.sm, color: colors.textPrimary, marginLeft: spacing.xs },
    miniStreak: { flexDirection: 'row', alignItems: 'center', marginLeft: spacing.xs, gap: 2 },
    miniStreakText: { fontSize: fontSize.xs, color: colors.streakOrange },

    checkInsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    checkInThumb: { width: '31%', aspectRatio: 1, borderRadius: borderRadius.md, overflow: 'hidden' },
    checkInImage: { width: '100%', height: '100%' },
});

export default ProfileScreen;
