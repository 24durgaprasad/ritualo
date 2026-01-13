import Ritual from '../models/Ritual.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

/**
 * Calculate days difference between two dates (ignoring time)
 */
export const getDaysDiff = (date1, date2) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    d1.setHours(0, 0, 0, 0);
    d2.setHours(0, 0, 0, 0);
    return Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));
};

/**
 * Update streak for a ritual after a check-in
 */
export const updateStreak = async (ritual) => {
    const now = new Date();
    const lastCompleted = ritual.lastCompletedAt;

    if (ritual.frequency === 'daily') {
        if (!lastCompleted) {
            // First check-in ever
            ritual.currentStreak = 1;
        } else {
            const daysSinceLastCompletion = getDaysDiff(lastCompleted, now);

            if (daysSinceLastCompletion === 0) {
                // Already completed today, don't increment
                return ritual;
            } else if (daysSinceLastCompletion === 1) {
                // Consecutive day - continue streak
                ritual.currentStreak += 1;
            } else {
                // Missed day(s) - reset streak
                ritual.currentStreak = 1;
            }
        }
    } else if (ritual.frequency === 'weekly') {
        if (!lastCompleted) {
            ritual.currentStreak = 1;
        } else {
            const daysSinceLastCompletion = getDaysDiff(lastCompleted, now);

            if (daysSinceLastCompletion <= 7) {
                // Within the week, might be same week completion
                if (daysSinceLastCompletion >= 5) {
                    // At least 5 days passed, likely new week
                    ritual.currentStreak += 1;
                }
                // Otherwise, same week - no change needed
            } else if (daysSinceLastCompletion <= 14) {
                // Completed in consecutive weeks
                ritual.currentStreak += 1;
            } else {
                // Missed too many weeks
                ritual.currentStreak = 1;
            }
        }
    }

    // Update best streak if current exceeds it
    if (ritual.currentStreak > ritual.bestStreak) {
        ritual.bestStreak = ritual.currentStreak;
    }

    // Update total completions
    ritual.totalCompletions += 1;

    // Update last completed time
    ritual.lastCompletedAt = now;

    await ritual.save();

    // Check for streak milestones and create notifications
    await checkStreakMilestones(ritual);

    return ritual;
};

/**
 * Check for streak milestones and notify user
 */
const checkStreakMilestones = async (ritual) => {
    const milestones = [7, 14, 21, 30, 50, 100, 150, 200, 365];
    const streak = ritual.currentStreak;

    if (milestones.includes(streak)) {
        await Notification.createNotification({
            user: ritual.user,
            type: 'streak_milestone',
            ritual: ritual._id,
            message: `🔥 Amazing! You've hit a ${streak}-day streak on "${ritual.name}"!`,
            data: { streak, ritualName: ritual.name }
        });
    }
};

/**
 * Check for missed rituals and reset streaks
 * Should be run daily via cron job
 */
export const checkMissedRituals = async () => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    // Find all active daily rituals that weren't completed yesterday
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    const rituals = await Ritual.find({
        isActive: true,
        frequency: 'daily',
        currentStreak: { $gt: 0 }
    });

    for (const ritual of rituals) {
        if (!ritual.lastCompletedAt) continue;

        const daysSinceCompletion = getDaysDiff(ritual.lastCompletedAt, now);

        if (daysSinceCompletion > 1) {
            // Missed a day - reset streak
            const previousStreak = ritual.currentStreak;
            ritual.currentStreak = 0;
            await ritual.save();

            // Send notification about broken streak
            if (previousStreak >= 3) {
                await Notification.createNotification({
                    user: ritual.user,
                    type: 'missed_ritual',
                    ritual: ritual._id,
                    message: `😢 Your ${previousStreak}-day streak on "${ritual.name}" was broken. Start fresh today!`,
                    data: { previousStreak, ritualName: ritual.name }
                });
            }
        }
    }
};

/**
 * Send streak at risk notifications
 * Should be run in the evening via cron job
 */
export const sendStreakAtRiskNotifications = async () => {
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    // Find rituals with active streaks that haven't been completed today
    const rituals = await Ritual.find({
        isActive: true,
        frequency: 'daily',
        currentStreak: { $gte: 3 },
        $or: [
            { lastCompletedAt: { $lt: todayStart } },
            { lastCompletedAt: null }
        ]
    });

    for (const ritual of rituals) {
        await Notification.createNotification({
            user: ritual.user,
            type: 'streak_at_risk',
            ritual: ritual._id,
            message: `⚠️ Your ${ritual.currentStreak}-day streak on "${ritual.name}" is at risk! Complete it before midnight.`,
            data: { streak: ritual.currentStreak, ritualName: ritual.name }
        });
    }
};

/**
 * Update user's total streak count
 */
export const updateUserStreakCount = async (userId) => {
    const rituals = await Ritual.find({ user: userId, isActive: true });
    const totalStreak = rituals.reduce((sum, r) => sum + r.currentStreak, 0);
    const activeRitualsCount = rituals.length;

    await User.findByIdAndUpdate(userId, {
        totalStreakCount: totalStreak,
        activeRitualsCount
    });
};
