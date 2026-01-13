import { Link } from 'react-router-dom';
import { Flame, Camera, Users, Zap, Target, TrendingUp, ArrowRight, Trophy, Star, Gamepad2 } from 'lucide-react';

const Home = () => {
    const features = [
        {
            icon: Camera,
            title: 'Photo Proof',
            description: 'Upload proof of your completed habits. Real progress, no cheating.'
        },
        {
            icon: Flame,
            title: 'Streak System',
            description: 'Build momentum with daily streaks. Watch your fire grow.'
        },
        {
            icon: Trophy,
            title: 'Level Up',
            description: 'Earn XP for every check-in. Unlock achievements as you grow.'
        },
        {
            icon: Users,
            title: 'Accountability',
            description: 'Share progress with friends. Get motivated together.'
        }
    ];

    const stats = [
        { value: '25+', label: 'XP per check-in' },
        { value: '∞', label: 'Streak potential' },
        { value: '6', label: 'Achievement badges' },
    ];

    return (
        <div className="min-h-screen noise-bg">
            {/* Hero */}
            <section className="min-h-screen flex items-center justify-center px-4 relative">
                {/* Grid background */}
                <div
                    className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                        backgroundSize: '50px 50px'
                    }}
                ></div>

                <div className="relative z-10 max-w-4xl mx-auto text-center">
                    {/* Logo */}
                    <div className="flex items-center justify-center gap-3 mb-8 fade-in">
                        <div className="level-badge">
                            <Flame className="w-6 h-6" />
                        </div>
                    </div>

                    {/* Headline */}
                    <h1 className="text-5xl sm:text-7xl font-bold mb-6 tracking-tight fade-in">
                        <span className="text-white">Build habits.</span>
                        <br />
                        <span className="text-gray-500">Level up.</span>
                    </h1>

                    {/* Subheadline */}
                    <p className="text-xl text-gray-500 max-w-xl mx-auto mb-10 fade-in">
                        The gamified habit tracker for students, developers, and productivity warriors.
                    </p>

                    {/* CTA */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 fade-in">
                        <Link to="/signup" className="btn-primary flex items-center gap-2 text-lg px-8">
                            Start Playing
                            <Gamepad2 className="w-5 h-5" />
                        </Link>
                        <Link to="/login" className="btn-secondary text-lg">
                            Sign In
                        </Link>
                    </div>

                    {/* Stats */}
                    <div className="flex justify-center gap-12 fade-in">
                        {stats.map(({ value, label }) => (
                            <div key={label} className="text-center">
                                <div className="text-3xl font-bold">{value}</div>
                                <div className="text-sm text-gray-500">{label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-24 px-4 border-t border-[var(--border)]">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-4">How it works</h2>
                        <p className="text-gray-500 max-w-lg mx-auto">
                            Complete quests, earn XP, unlock achievements
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map(({ icon: Icon, title, description }, index) => (
                            <div
                                key={title}
                                className="card card-interactive text-center"
                            >
                                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-[var(--bg-secondary)] flex items-center justify-center">
                                    <Icon className="w-6 h-6" />
                                </div>
                                <h3 className="font-semibold mb-2">{title}</h3>
                                <p className="text-sm text-gray-500">{description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Gamification preview */}
            <section className="py-24 px-4">
                <div className="max-w-5xl mx-auto">
                    <div className="card p-8 sm:p-12">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div>
                                <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                                    <Gamepad2 className="w-4 h-4" />
                                    GAMIFICATION
                                </div>
                                <h2 className="text-3xl font-bold mb-4">
                                    Turn habits into a game
                                </h2>
                                <p className="text-gray-500 mb-6">
                                    Every check-in earns XP. Level up your character, unlock badges,
                                    and compete with friends on the leaderboard.
                                </p>
                                <ul className="space-y-3">
                                    {[
                                        'Earn 25 XP per completed quest',
                                        'Unlock 6+ achievement badges',
                                        'Track your level progression',
                                        'Compete with friends'
                                    ].map((item) => (
                                        <li key={item} className="flex items-center gap-3 text-sm">
                                            <Star className="w-4 h-4 text-yellow-500" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Mock level card */}
                            <div className="bg-[var(--bg-secondary)] rounded-2xl p-6 border border-[var(--border)]">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="level-badge text-xl">12</div>
                                    <div>
                                        <div className="font-semibold">Your Name</div>
                                        <div className="text-sm text-gray-500">2,450 XP</div>
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-500">Level 12 → 13</span>
                                        <span>450/600 XP</span>
                                    </div>
                                    <div className="xp-bar">
                                        <div className="xp-bar-fill" style={{ width: '75%' }}></div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {['🔥', '💎', '⭐'].map((emoji, i) => (
                                        <div key={i} className="achievement unlocked">
                                            <div className="achievement-icon">{emoji}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-24 px-4 border-t border-[var(--border)]">
                <div className="max-w-2xl mx-auto text-center">
                    <h2 className="text-3xl font-bold mb-4">Ready to level up?</h2>
                    <p className="text-gray-500 mb-8">
                        Join the game. Build habits. Become your best self.
                    </p>
                    <Link to="/signup" className="btn-primary inline-flex items-center gap-2 text-lg px-8">
                        Get Started
                        <ArrowRight className="w-5 h-5" />
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-4 border-t border-[var(--border)]">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Flame className="w-5 h-5" />
                        <span className="font-semibold">Ritualo</span>
                    </div>
                    <p className="text-sm text-gray-500">
                        Built for productivity warriors
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Home;
