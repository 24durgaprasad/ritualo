import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { notificationsAPI } from '../../services/api';
import {
    LayoutDashboard,
    Flame,
    Users,
    Bell,
    Menu,
    X,
    LogOut,
    User,
    Rss,
    Zap
} from 'lucide-react';

const Layout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await notificationsAPI.getAll({ unreadOnly: true });
            setUnreadCount(res.data.unreadCount);
        } catch (error) {
            console.error('Failed to fetch notifications');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const navItems = [
        { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/rituals', icon: Flame, label: 'Quests' },
        { to: '/feed', icon: Rss, label: 'Feed' },
        { to: '/friends', icon: Users, label: 'Friends' },
    ];

    return (
        <div className="min-h-screen">
            {/* Top Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--bg-primary)] border-b border-[var(--border)]">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <NavLink to="/dashboard" className="flex items-center gap-3">
                            <div className="level-badge w-8 h-8 text-sm">
                                <Flame className="w-4 h-4" />
                            </div>
                            <span className="text-lg font-bold hidden sm:block">Ritualo</span>
                        </NavLink>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center gap-1">
                            {navItems.map(({ to, icon: Icon, label }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    className={({ isActive }) =>
                                        `nav-link flex items-center gap-2 ${isActive ? 'active' : ''}`
                                    }
                                >
                                    <Icon className="w-4 h-4" />
                                    <span>{label}</span>
                                </NavLink>
                            ))}
                        </div>

                        {/* Right side */}
                        <div className="flex items-center gap-2">
                            {/* Notifications */}
                            <button className="relative p-2 rounded-lg hover:bg-[var(--accent-dim)] transition-colors">
                                <Bell className="w-5 h-5 text-gray-500" />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            {/* Profile */}
                            <NavLink
                                to="/profile"
                                className="flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--accent-dim)] transition-colors"
                            >
                                <div className="w-8 h-8 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] flex items-center justify-center overflow-hidden">
                                    {user?.profilePhoto ? (
                                        <img src={user.profilePhoto} alt={user.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-4 h-4 text-gray-500" />
                                    )}
                                </div>
                            </NavLink>

                            {/* Logout */}
                            <button
                                onClick={handleLogout}
                                className="p-2 rounded-lg hover:bg-[var(--accent-dim)] transition-colors text-gray-500 hover:text-red-400"
                                title="Logout"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>

                            {/* Mobile menu */}
                            <button
                                className="md:hidden p-2 rounded-lg hover:bg-[var(--accent-dim)]"
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            >
                                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden bg-[var(--bg-secondary)] border-t border-[var(--border)]">
                        <div className="px-4 py-4 space-y-1">
                            {navItems.map(({ to, icon: Icon, label }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `nav-link flex items-center gap-3 w-full ${isActive ? 'active' : ''}`
                                    }
                                >
                                    <Icon className="w-5 h-5" />
                                    <span>{label}</span>
                                </NavLink>
                            ))}
                        </div>
                    </div>
                )}
            </nav>

            {/* Main content */}
            <main className="pt-20 pb-8 px-4 sm:px-6 max-w-6xl mx-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
