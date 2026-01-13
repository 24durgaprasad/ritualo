import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Alert,
    Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { ritualsAPI, feedAPI } from '../services/api';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import {
    Target, Flame, Trophy, Zap, Camera, CheckCircle2,
    Crown, ArrowRight, Plus
} from 'lucide-react-native';
import CheckInModal from '../components/CheckInModal';

// XP calculations
const calculateLevel = (totalXP) => {
    let level = 1;
    let xpForNextLevel = 100;
    let remainingXP = totalXP;

    while (remainingXP >= xpForNextLevel) {
        remainingXP -= xpForNextLevel;
        level++;
        xpForNextLevel = Math.floor(xpForNextLevel * 1.5);
    }

    return {
        level,
        currentXP: remainingXP,
        xpForNextLevel,
        progress: (remainingXP / xpForNextLevel) * 100
    };
};

const XP_PER_CHECKIN = 25;

const DashboardScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [todayRituals, setTodayRituals] = useState([]);
    const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
    const [feedStats, setFeedStats] = useState(null);
    const [selectedRitual, setSelectedRitual] = useState(null);
    const [showCheckIn, setShowCheckIn] = useState(false);

    const totalXP = (user?.totalStreakCount || 0) * 10 + (stats.completed || 0) * XP_PER_CHECKIN;
    const levelData = calculateLevel(totalXP);

    const achievements = [
        { id: '1', icon: '🎯', name: 'First Steps', unlocked: (user?.activeRitualsCount || 0) >= 1 },
        { id: '2', icon: '🔥', name: 'On Fire', unlocked: (user?.totalStreakCount || 0) >= 7 },
        { id: '3', icon: '💎', name: 'Diamond', unlocked: (user?.totalStreakCount || 0) >= 30 },
        { id: '4', icon: '🌅', name: 'Early Bird', unlocked: false },
        { id: '5', icon: '👥', name: 'Social', unlocked: false },
        { id: '6', icon: '⭐', name: 'Perfect', unlocked: false },
    ];

    const fetchData = useCallback(async () => {
        try {
            const [ritualsRes, feedStatsRes] = await Promise.all([
                ritualsAPI.getToday(),
                feedAPI.getStats()
            ]);
            setTodayRituals(ritualsRes.data.data.rituals);
            setStats(ritualsRes.data.data.stats);
            setFeedStats(feedStatsRes.data.data);
        } catch (error) {
            console.error('Failed to fetch dashboard:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const handleCheckIn = (ritual) => {
        setSelectedRitual(ritual);
        setShowCheckIn(true);
    };

    const handleCheckInComplete = () => {
        setShowCheckIn(false);
        setSelectedRitual(null);
        Alert.alert('🎮 +25 XP!', 'Quest completed!');
        fetchData();
    };

    const completionPercent = stats.total > 0
        ? Math.round((stats.completed / stats.total) * 100)
        : 0;

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.textPrimary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.textPrimary} />
                }
            >
                {/* Level Header */}
                <View style={styles.levelCard}>
                    <View style={styles.levelHeader}>
                        <View style={styles.levelBadge}>
                            <Text style={styles.levelNumber}>{levelData.level}</Text>
                        </View>
                        <View style={styles.levelInfo}>
                            <View style={styles.nameRow}>
                                <Text style={styles.userName}>{user?.name}</Text>
                                <Crown color={colors.achievementGold} size={16} />
                            </View>
                            <Text style={styles.levelSubtext}>Level {levelData.level} • {totalXP} XP</Text>
                        </View>
                    </View>

                    {/* XP Bar */}
                    <View style={styles.xpBarContainer}>
                        <View style={styles.xpBarLabels}>
                            <Text style={styles.xpLabel}>Next level</Text>
                            <Text style={styles.xpValue}>{levelData.currentXP}/{levelData.xpForNextLevel}</Text>
                        </View>
                        <View style={styles.xpBar}>
                            <View style={[styles.xpBarFill, { width: `${levelData.progress}%` }]} />
                        </View>
                    </View>
                </View>

                {/* Stats Row */}
                <View style={styles.statsRow}>
                    <StatCard icon={Target} label="Today" value={`${stats.completed}/${stats.total}`} subtext={`${completionPercent}%`} />
                    <StatCard icon={Flame} label="Streak" value={user?.totalStreakCount || 0} subtext="days" fire />
                    <StatCard icon={Zap} label="XP Today" value={`+${stats.completed * XP_PER_CHECKIN}`} subtext="earned" />
                    <StatCard icon={Trophy} label="Badges" value={achievements.filter(a => a.unlocked).length} subtext={`of ${achievements.length}`} />
                </View>

                {/* Achievements */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Trophy color={colors.textPrimary} size={18} />
                        <Text style={styles.sectionTitle}>Achievements</Text>
                    </View>
                    <View style={styles.achievementsGrid}>
                        {achievements.map((ach) => (
                            <View
                                key={ach.id}
                                style={[styles.achievement, ach.unlocked && styles.achievementUnlocked]}
                            >
                                <Text style={[styles.achievementIcon, !ach.unlocked && styles.achievementLocked]}>
                                    {ach.icon}
                                </Text>
                                <Text style={styles.achievementName}>{ach.name}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Today's Quests */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Target color={colors.textPrimary} size={18} />
                        <Text style={styles.sectionTitle}>Today's Quests</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Quests')}>
                            <Plus color={colors.textMuted} size={18} />
                        </TouchableOpacity>
                    </View>

                    {todayRituals.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Target color={colors.textMuted} size={32} />
                            <Text style={styles.emptyTitle}>No quests yet</Text>
                            <Text style={styles.emptySubtext}>Create your first quest to earn XP</Text>
                            <TouchableOpacity
                                style={styles.emptyButton}
                                onPress={() => navigation.navigate('Quests')}
                            >
                                <Plus color={colors.bgPrimary} size={16} />
                                <Text style={styles.emptyButtonText}>Create Quest</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        todayRituals.map((ritual) => (
                            <RitualCard
                                key={ritual._id}
                                ritual={ritual}
                                onCheckIn={() => handleCheckIn(ritual)}
                            />
                        ))
                    )}
                </View>
            </ScrollView>

            {/* Check-in Modal */}
            {showCheckIn && selectedRitual && (
                <CheckInModal
                    visible={showCheckIn}
                    ritual={selectedRitual}
                    onClose={() => setShowCheckIn(false)}
                    onComplete={handleCheckInComplete}
                />
            )}
        </SafeAreaView>
    );
};

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, subtext, fire }) => (
    <View style={styles.statCard}>
        <Icon color={fire ? colors.streakOrange : colors.textMuted} size={18} />
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
    </View>
);

// Ritual Card Component
const RitualCard = ({ ritual, onCheckIn }) => {
    const isCompleted = ritual.isCompletedToday;

    return (
        <View style={[styles.ritualCard, isCompleted && styles.ritualCompleted]}>
            <View style={[styles.ritualIcon, { backgroundColor: `${ritual.color}30` }]}>
                <Text style={styles.ritualEmoji}>{ritual.icon}</Text>
            </View>
            <View style={styles.ritualInfo}>
                <View style={styles.ritualHeader}>
                    <Text style={styles.ritualName}>{ritual.name}</Text>
                    {ritual.currentStreak > 0 && (
                        <View style={styles.streakBadge}>
                            <Flame color="#fff" size={12} />
                            <Text style={styles.streakText}>{ritual.currentStreak}</Text>
                        </View>
                    )}
                </View>
                <Text style={styles.ritualType}>{ritual.type} • +{XP_PER_CHECKIN} XP</Text>
            </View>
            {isCompleted ? (
                <CheckCircle2 color={colors.success} size={24} />
            ) : (
                <TouchableOpacity style={styles.checkInButton} onPress={onCheckIn}>
                    <Camera color={colors.bgPrimary} size={16} />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bgPrimary },

    levelCard: {
        backgroundColor: colors.bgCard,
        margin: spacing.md,
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.border,
    },
    levelHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
    levelBadge: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.md,
        backgroundColor: colors.xpBlue,
        justifyContent: 'center',
        alignItems: 'center',
    },
    levelNumber: { color: colors.textPrimary, fontSize: fontSize.lg, fontWeight: 'bold' },
    levelInfo: { marginLeft: spacing.md, flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    userName: { fontSize: fontSize.lg, fontWeight: 'bold', color: colors.textPrimary },
    levelSubtext: { fontSize: fontSize.xs, color: colors.textMuted },

    xpBarContainer: {},
    xpBarLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
    xpLabel: { fontSize: fontSize.xs, color: colors.textMuted },
    xpValue: { fontSize: fontSize.xs, color: colors.textPrimary },
    xpBar: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
    xpBarFill: { height: '100%', backgroundColor: colors.xpBlue, borderRadius: 4 },

    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: spacing.md,
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    statCard: {
        flex: 1,
        backgroundColor: colors.bgCard,
        padding: spacing.sm,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
    },
    statValue: { fontSize: fontSize.lg, fontWeight: 'bold', color: colors.textPrimary, marginTop: spacing.xs },
    statLabel: { fontSize: fontSize.xs, color: colors.textMuted },

    section: { padding: spacing.md },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
    sectionTitle: { flex: 1, fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary },

    achievementsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    achievement: {
        width: '30%',
        backgroundColor: colors.bgSecondary,
        padding: spacing.sm,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
    },
    achievementUnlocked: { borderColor: colors.achievementGold },
    achievementIcon: { fontSize: 24, marginBottom: spacing.xs },
    achievementLocked: { opacity: 0.3 },
    achievementName: { fontSize: fontSize.xs, color: colors.textMuted },

    emptyState: { alignItems: 'center', padding: spacing.xl },
    emptyTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary, marginTop: spacing.md },
    emptySubtext: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing.xs },
    emptyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: colors.textPrimary,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
        marginTop: spacing.md,
    },
    emptyButtonText: { color: colors.bgPrimary, fontWeight: '600' },

    ritualCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.bgSecondary,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        marginBottom: spacing.sm,
    },
    ritualCompleted: { backgroundColor: 'rgba(34, 197, 94, 0.1)', borderWidth: 1, borderColor: 'rgba(34, 197, 94, 0.3)' },
    ritualIcon: { width: 44, height: 44, borderRadius: borderRadius.md, justifyContent: 'center', alignItems: 'center' },
    ritualEmoji: { fontSize: 20 },
    ritualInfo: { flex: 1, marginLeft: spacing.md },
    ritualHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    ritualName: { fontSize: fontSize.md, fontWeight: '500', color: colors.textPrimary },
    ritualType: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
    streakBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        backgroundColor: colors.streakOrange,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: borderRadius.full,
    },
    streakText: { fontSize: fontSize.xs, color: '#fff', fontWeight: '600' },
    checkInButton: {
        backgroundColor: colors.textPrimary,
        width: 36,
        height: 36,
        borderRadius: borderRadius.sm,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default DashboardScreen;
