import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ritualsAPI, checkInsAPI, feedAPI } from '../services/api';
import {
    Flame, Target, TrendingUp, CheckCircle2, Camera, Plus,
    Calendar, Award, Users, ArrowRight, Zap, Trophy, Star, Crown
} from 'lucide-react';
import toast from 'react-hot-toast';
import CheckInModal from '../components/CheckIn/CheckInModal';

// XP and Level calculations
const calculateLevel = (totalXP) => {
    // Each level requires progressively more XP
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

// XP rewards
const XP_REWARDS = {
    checkIn: 25,
    streak7: 50,
    streak30: 200,
    firstRitual: 50,
    weeklyComplete: 100
};

const Dashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [todayRituals, setTodayRituals] = useState([]);
    const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
    const [feedStats, setFeedStats] = useState(null);
    const [selectedRitual, setSelectedRitual] = useState(null);
    const [showCheckInModal, setShowCheckInModal] = useState(false);
    const [xpPopup, setXpPopup] = useState(null);

    // Calculate user's total XP based on activity
    const totalXP = (user?.totalStreakCount || 0) * 10 + (stats.completed || 0) * XP_REWARDS.checkIn;
    const levelData = calculateLevel(totalXP);

    // Achievements
    const achievements = [
        { id: 'first_ritual', icon: '🎯', name: 'First Steps', desc: 'Create your first ritual', unlocked: (user?.activeRitualsCount || 0) >= 1 },
        { id: 'streak_7', icon: '🔥', name: 'On Fire', desc: '7-day streak', unlocked: (user?.totalStreakCount || 0) >= 7 },
        { id: 'streak_30', icon: '💎', name: 'Diamond', desc: '30-day streak', unlocked: (user?.totalStreakCount || 0) >= 30 },
        { id: 'early_bird', icon: '🌅', name: 'Early Bird', desc: 'Check in before 8 AM', unlocked: false },
        { id: 'social', icon: '👥', name: 'Social', desc: 'Add 5 friends', unlocked: (feedStats?.friendsCount || 0) >= 5 },
        { id: 'perfect_week', icon: '⭐', name: 'Perfect Week', desc: '100% completion', unlocked: false },
    ];

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [ritualsRes, feedStatsRes] = await Promise.all([
                ritualsAPI.getToday(),
                feedAPI.getStats()
            ]);
            setTodayRituals(ritualsRes.data.data.rituals);
            setStats(ritualsRes.data.data.stats);
            setFeedStats(feedStatsRes.data.data);
        } catch (error) {
            toast.error('Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = (ritual) => {
        setSelectedRitual(ritual);
        setShowCheckInModal(true);
    };

    const handleCheckInComplete = () => {
        setShowCheckInModal(false);
        setSelectedRitual(null);

        // Show XP popup
        setXpPopup({ amount: XP_REWARDS.checkIn, x: 50, y: 50 });
        setTimeout(() => setXpPopup(null), 1000);

        fetchData();
        toast.success('+25 XP! 🎮');
    };

    const completionPercentage = stats.total > 0
        ? Math.round((stats.completed / stats.total) * 100)
        : 0;

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 fade-in">
            {/* XP Popup */}
            {xpPopup && (
                <div
                    className="fixed text-2xl font-bold text-green-400 xp-popup pointer-events-none z-50"
                    style={{ left: '50%', top: '30%' }}
                >
                    +{xpPopup.amount} XP
                </div>
            )}

            {/* Level & XP Header */}
            <div className="card card-interactive">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="level-badge">
                            {levelData.level}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-bold">{user?.name}</h1>
                                <Crown className="w-5 h-5 text-yellow-500" />
                            </div>
                            <p className="text-sm text-gray-500">Level {levelData.level} • {totalXP} XP total</p>
                        </div>
                    </div>

                    {/* XP Progress */}
                    <div className="flex-1 max-w-xs">
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-500">Next level</span>
                            <span className="font-mono">{levelData.currentXP}/{levelData.xpForNextLevel} XP</span>
                        </div>
                        <div className="xp-bar">
                            <div
                                className="xp-bar-fill"
                                style={{ width: `${levelData.progress}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    icon={Target}
                    label="Today"
                    value={`${stats.completed}/${stats.total}`}
                    subtext={completionPercentage === 100 ? '🎉 Complete!' : `${completionPercentage}%`}
                    highlight={completionPercentage === 100}
                />
                <StatCard
                    icon={Flame}
                    label="Total Streak"
                    value={user?.totalStreakCount || 0}
                    subtext="days"
                    fire={true}
                />
                <StatCard
                    icon={Zap}
                    label="XP Today"
                    value={`+${stats.completed * XP_REWARDS.checkIn}`}
                    subtext="earned"
                />
                <StatCard
                    icon={Trophy}
                    label="Achievements"
                    value={achievements.filter(a => a.unlocked).length}
                    subtext={`of ${achievements.length}`}
                />
            </div>

            {/* Achievements Preview */}
            <div className="card">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Trophy className="w-5 h-5" />
                        Achievements
                    </h2>
                    <span className="text-sm text-gray-500">
                        {achievements.filter(a => a.unlocked).length}/{achievements.length} unlocked
                    </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {achievements.map((ach) => (
                        <div
                            key={ach.id}
                            className={`achievement ${ach.unlocked ? 'unlocked' : ''}`}
                            title={`${ach.name}: ${ach.desc}`}
                        >
                            <div className={`achievement-icon ${ach.unlocked ? '' : ''}`}>
                                {ach.icon}
                            </div>
                            <p className="text-xs truncate">{ach.name}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Today's Rituals */}
            <div className="card">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Today's Quests
                    </h2>
                    <Link to="/rituals" className="text-sm text-gray-500 hover:text-white flex items-center gap-1">
                        <Plus className="w-4 h-4" />
                        New
                    </Link>
                </div>

                {todayRituals.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--bg-secondary)] flex items-center justify-center">
                            <Target className="w-8 h-8 text-gray-500" />
                        </div>
                        <h3 className="font-medium mb-2">No quests yet</h3>
                        <p className="text-gray-500 text-sm mb-4">Create your first ritual to start earning XP</p>
                        <Link to="/rituals" className="btn-primary inline-flex items-center gap-2 text-sm">
                            <Plus className="w-4 h-4" />
                            Create Quest
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {todayRituals.map((ritual, idx) => (
                            <RitualCard
                                key={ritual._id}
                                ritual={ritual}
                                onCheckIn={() => handleCheckIn(ritual)}
                                delay={idx * 0.1}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className="grid sm:grid-cols-2 gap-4">
                <Link to="/feed" className="card card-interactive group">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[var(--bg-secondary)] flex items-center justify-center">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Activity Feed</h3>
                                <p className="text-sm text-gray-500">{feedStats?.todayCheckIns || 0} check-ins today</p>
                            </div>
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-500 group-hover:translate-x-1 transition-transform" />
                    </div>
                </Link>
                <Link to="/friends" className="card card-interactive group">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[var(--bg-secondary)] flex items-center justify-center">
                                <Users className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Friends</h3>
                                <p className="text-sm text-gray-500">{feedStats?.friendsCount || 0} connected</p>
                            </div>
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-500 group-hover:translate-x-1 transition-transform" />
                    </div>
                </Link>
            </div>

            {/* Check-in modal */}
            {showCheckInModal && selectedRitual && (
                <CheckInModal
                    ritual={selectedRitual}
                    onClose={() => setShowCheckInModal(false)}
                    onComplete={handleCheckInComplete}
                />
            )}
        </div>
    );
};

// Stat Card
const StatCard = ({ icon: Icon, label, value, subtext, fire, highlight }) => (
    <div className={`card ${highlight ? 'border-green-500/50' : ''}`}>
        <div className="flex items-center gap-3 mb-3">
            <Icon className={`w-5 h-5 ${fire ? 'text-orange-500 fire-animate' : 'text-gray-500'}`} />
            <span className="text-sm text-gray-500">{label}</span>
        </div>
        <div className="text-3xl font-bold count-up">{value}</div>
        <div className="text-sm text-gray-500">{subtext}</div>
    </div>
);

// Ritual Card
const RitualCard = ({ ritual, onCheckIn, delay }) => {
    const isCompleted = ritual.isCompletedToday;

    return (
        <div
            className={`flex items-center gap-4 p-4 rounded-xl transition-all slide-in ${isCompleted
                    ? 'bg-green-500/10 border border-green-500/20'
                    : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)]'
                }`}
            style={{ animationDelay: `${delay}s` }}
        >
            <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                style={{ backgroundColor: isCompleted ? 'rgba(34, 197, 94, 0.2)' : `${ritual.color}20` }}
            >
                {ritual.icon}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h3 className="font-medium truncate">{ritual.name}</h3>
                    {ritual.currentStreak > 0 && (
                        <span className="streak-badge text-xs">
                            <Flame className="w-3 h-3" />
                            {ritual.currentStreak}
                        </span>
                    )}
                </div>
                <p className="text-sm text-gray-500 flex items-center gap-2">
                    <span>{ritual.type}</span>
                    <span>•</span>
                    <span className="text-blue-400">+{XP_REWARDS.checkIn} XP</span>
                </p>
            </div>
            {isCompleted ? (
                <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle2 className="w-6 h-6" />
                </div>
            ) : (
                <button
                    onClick={onCheckIn}
                    className="btn-primary py-2 px-4 flex items-center gap-2 text-sm"
                >
                    <Camera className="w-4 h-4" />
                    <span className="hidden sm:inline">Check In</span>
                </button>
            )}
        </div>
    );
};

export default Dashboard;
