import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI, ritualsAPI, checkInsAPI } from '../services/api';
import {
    User, Camera, Edit2, Save, X, Flame, Target, Calendar,
    Award, MapPin, Link as LinkIcon
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Profile = () => {
    const { username } = useParams();
    const { user: currentUser, updateUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [rituals, setRituals] = useState([]);
    const [checkIns, setCheckIns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [editData, setEditData] = useState({ name: '', bio: '' });
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef(null);

    const isOwnProfile = !username || username === currentUser?.username;

    useEffect(() => {
        fetchProfile();
    }, [username]);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            if (isOwnProfile) {
                const [ritualsRes, checkInsRes] = await Promise.all([
                    ritualsAPI.getAll(true),
                    checkInsAPI.getAll({ limit: 12 })
                ]);
                setProfile(currentUser);
                setRituals(ritualsRes.data.data);
                setCheckIns(checkInsRes.data.data);
                setEditData({ name: currentUser?.name || '', bio: currentUser?.bio || '' });
            } else {
                const res = await userAPI.getProfile(username);
                setProfile(res.data.data.user);
                setRituals(res.data.data.rituals);
                setCheckIns(res.data.data.recentCheckIns);
            }
        } catch (error) {
            toast.error('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image must be less than 5MB');
            return;
        }

        try {
            const res = await userAPI.updatePhoto(file);
            updateUser(res.data.data);
            setProfile(res.data.data);
            toast.success('Profile photo updated!');
        } catch (error) {
            toast.error('Failed to update photo');
        }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            const res = await userAPI.updateProfile(editData);
            updateUser(res.data.data);
            setProfile(res.data.data);
            setEditing(false);
            toast.success('Profile updated!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="text-center py-16">
                <h2 className="text-2xl font-bold mb-2">User not found</h2>
                <p className="text-gray-400">This profile doesn't exist</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 fade-in">
            {/* Profile header */}
            <div className="card">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                    {/* Avatar */}
                    <div className="relative group">
                        <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center overflow-hidden">
                            {profile.profilePhoto ? (
                                <img
                                    src={profile.profilePhoto}
                                    alt={profile.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <User className="w-14 h-14 text-white" />
                            )}
                        </div>
                        {isOwnProfile && (
                            <>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity"
                                >
                                    <Camera className="w-8 h-8 text-white" />
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                    className="hidden"
                                />
                            </>
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 w-full">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                {editing ? (
                                    <input
                                        type="text"
                                        value={editData.name}
                                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                        className="input-field mb-2 text-2xl font-bold py-2"
                                        placeholder="Your name"
                                    />
                                ) : (
                                    <h1 className="text-2xl font-bold mb-1">{profile.name}</h1>
                                )}
                                <p className="text-gray-400">@{profile.username}</p>
                            </div>

                            {isOwnProfile && (
                                <div className="flex gap-2">
                                    {editing ? (
                                        <>
                                            <button
                                                onClick={() => setEditing(false)}
                                                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={handleSaveProfile}
                                                disabled={saving}
                                                className="btn-primary py-2 px-4 flex items-center gap-2"
                                            >
                                                {saving ? (
                                                    <div className="spinner w-4 h-4 border-2"></div>
                                                ) : (
                                                    <>
                                                        <Save className="w-4 h-4" />
                                                        Save
                                                    </>
                                                )}
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            onClick={() => setEditing(true)}
                                            className="btn-secondary py-2 px-4 flex items-center gap-2"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                            Edit
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Bio */}
                        <div className="mt-4">
                            {editing ? (
                                <textarea
                                    value={editData.bio}
                                    onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                                    className="input-field resize-none h-20"
                                    placeholder="Write a short bio..."
                                    maxLength={200}
                                />
                            ) : (
                                <p className="text-gray-300">
                                    {profile.bio || (isOwnProfile ? 'Add a bio to tell others about yourself' : 'No bio yet')}
                                </p>
                            )}
                        </div>

                        {/* Stats */}
                        <div className="flex gap-8 mt-6 pt-6 border-t border-white/10">
                            <div>
                                <div className="text-2xl font-bold text-indigo-400 flex items-center gap-2">
                                    <Flame className="w-5 h-5" />
                                    {profile.totalStreakCount || 0}
                                </div>
                                <div className="text-sm text-gray-500">Total Streak</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-purple-400 flex items-center gap-2">
                                    <Target className="w-5 h-5" />
                                    {profile.activeRitualsCount || rituals.length}
                                </div>
                                <div className="text-sm text-gray-500">Active Rituals</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-green-400 flex items-center gap-2">
                                    <Calendar className="w-5 h-5" />
                                    {format(new Date(profile.createdAt), 'MMM yyyy')}
                                </div>
                                <div className="text-sm text-gray-500">Joined</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Active Rituals */}
            {rituals.length > 0 && (
                <div>
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <Target className="w-5 h-5 text-indigo-400" />
                        Active Rituals
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {rituals.map((ritual) => (
                            <div
                                key={ritual._id}
                                className="card p-4 flex items-center gap-3"
                            >
                                <div
                                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                                    style={{ backgroundColor: `${ritual.color}20` }}
                                >
                                    {ritual.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-medium truncate">{ritual.name}</h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-400">
                                        <span>{ritual.type}</span>
                                        {ritual.currentStreak > 0 && (
                                            <span className="flex items-center gap-1 text-orange-400">
                                                <Flame className="w-3 h-3" />
                                                {ritual.currentStreak}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recent Check-ins */}
            {checkIns.length > 0 && (
                <div>
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <Camera className="w-5 h-5 text-indigo-400" />
                        Recent Check-ins
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        {checkIns.map((checkIn) => (
                            <div
                                key={checkIn._id}
                                className="aspect-square rounded-xl overflow-hidden relative group"
                            >
                                <img
                                    src={checkIn.imageUrl}
                                    alt="Check-in"
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg">{checkIn.ritual?.icon}</span>
                                        <span className="text-sm font-medium truncate">{checkIn.ritual?.name}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
