import { useState, useEffect } from 'react';
import { ritualsAPI } from '../services/api';
import {
    Plus, Flame, Target, Trash2, Edit2, X, Check, Eye, EyeOff,
    Users, Globe, Lock
} from 'lucide-react';
import toast from 'react-hot-toast';

const RITUAL_TYPES = [
    { value: 'Study', icon: '📚', color: '#3b82f6' },
    { value: 'Fitness', icon: '💪', color: '#f97316' },
    { value: 'Work', icon: '💼', color: '#8b5cf6' },
    { value: 'Mental Health', icon: '🧠', color: '#10b981' },
    { value: 'Creativity', icon: '🎨', color: '#ec4899' },
    { value: 'Other', icon: '✨', color: '#6366f1' }
];

const RITUAL_ICONS = ['📚', '💪', '💼', '🧠', '🎨', '✨', '💻', '📖', '🏃', '🧘', '🎯', '📝', '🎸', '🖌️', '📷', '🌱'];

const Rituals = () => {
    const [rituals, setRituals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingRitual, setEditingRitual] = useState(null);

    useEffect(() => {
        fetchRituals();
    }, []);

    const fetchRituals = async () => {
        try {
            const res = await ritualsAPI.getAll(false);
            setRituals(res.data.data);
        } catch (error) {
            toast.error('Failed to load rituals');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingRitual(null);
        setShowModal(true);
    };

    const handleEdit = (ritual) => {
        setEditingRitual(ritual);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this ritual?')) return;

        try {
            await ritualsAPI.delete(id);
            setRituals(rituals.filter(r => r._id !== id));
            toast.success('Ritual deleted');
        } catch (error) {
            toast.error('Failed to delete ritual');
        }
    };

    const handleSave = async (data) => {
        try {
            if (editingRitual) {
                const res = await ritualsAPI.update(editingRitual._id, data);
                setRituals(rituals.map(r => r._id === editingRitual._id ? res.data.data : r));
                toast.success('Ritual updated');
            } else {
                const res = await ritualsAPI.create(data);
                setRituals([res.data.data, ...rituals]);
                toast.success('Ritual created! 🎯');
            }
            setShowModal(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save ritual');
        }
    };

    const handleToggleActive = async (ritual) => {
        try {
            const res = await ritualsAPI.update(ritual._id, { isActive: !ritual.isActive });
            setRituals(rituals.map(r => r._id === ritual._id ? res.data.data : r));
            toast.success(ritual.isActive ? 'Ritual paused' : 'Ritual resumed');
        } catch (error) {
            toast.error('Failed to update ritual');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        <span className="gradient-text">My Rituals</span>
                    </h1>
                    <p className="text-gray-400 mt-1">Manage your daily habits</p>
                </div>
                <button onClick={handleCreate} className="btn-primary flex items-center gap-2 w-fit">
                    <Plus className="w-5 h-5" />
                    <span>New Ritual</span>
                </button>
            </div>

            {/* Rituals list */}
            {rituals.length === 0 ? (
                <div className="card text-center py-16">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 flex items-center justify-center">
                        <Target className="w-10 h-10 text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No rituals yet</h3>
                    <p className="text-gray-400 mb-6 max-w-md mx-auto">
                        Create your first ritual to start tracking your habits and building streaks
                    </p>
                    <button onClick={handleCreate} className="btn-primary inline-flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        Create Your First Ritual
                    </button>
                </div>
            ) : (
                <div className="grid gap-4">
                    {rituals.map((ritual) => (
                        <RitualCard
                            key={ritual._id}
                            ritual={ritual}
                            onEdit={() => handleEdit(ritual)}
                            onDelete={() => handleDelete(ritual._id)}
                            onToggleActive={() => handleToggleActive(ritual)}
                        />
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <RitualModal
                    ritual={editingRitual}
                    onClose={() => setShowModal(false)}
                    onSave={handleSave}
                />
            )}
        </div>
    );
};

// Ritual card
const RitualCard = ({ ritual, onEdit, onDelete, onToggleActive }) => {
    const visibilityIcons = {
        private: Lock,
        friends: Users,
        public: Globe
    };
    const VisIcon = visibilityIcons[ritual.visibility];

    return (
        <div className={`card ${!ritual.isActive ? 'opacity-60' : ''}`}>
            <div className="flex items-start gap-4">
                <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl flex-shrink-0"
                    style={{ backgroundColor: `${ritual.color}20` }}
                >
                    {ritual.icon}
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h3 className="text-lg font-semibold">{ritual.name}</h3>
                                {ritual.currentStreak > 0 && (
                                    <span className="streak-badge text-sm">
                                        <Flame className="w-4 h-4" />
                                        {ritual.currentStreak}
                                    </span>
                                )}
                                {!ritual.isActive && (
                                    <span className="px-2 py-0.5 bg-gray-500/20 text-gray-400 rounded text-xs">Paused</span>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400">
                                <span className="flex items-center gap-1">
                                    <span
                                        className="w-2 h-2 rounded-full"
                                        style={{ backgroundColor: ritual.color }}
                                    ></span>
                                    {ritual.type}
                                </span>
                                <span>•</span>
                                <span className="capitalize">{ritual.frequency}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <VisIcon className="w-3 h-3" />
                                    <span className="capitalize">{ritual.visibility}</span>
                                </span>
                            </div>
                            {ritual.description && (
                                <p className="text-sm text-gray-500 mt-2">{ritual.description}</p>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={onToggleActive}
                                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                                title={ritual.isActive ? 'Pause' : 'Resume'}
                            >
                                {ritual.isActive ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                            <button
                                onClick={onEdit}
                                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                            >
                                <Edit2 className="w-5 h-5" />
                            </button>
                            <button
                                onClick={onDelete}
                                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-red-400"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-6 mt-4 pt-4 border-t border-white/10">
                        <div>
                            <div className="text-2xl font-bold text-indigo-400">{ritual.currentStreak}</div>
                            <div className="text-xs text-gray-500">Current Streak</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-orange-400">{ritual.bestStreak}</div>
                            <div className="text-xs text-gray-500">Best Streak</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-green-400">{ritual.totalCompletions}</div>
                            <div className="text-xs text-gray-500">Total Check-ins</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Ritual create/edit modal
const RitualModal = ({ ritual, onClose, onSave }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: ritual?.name || '',
        description: ritual?.description || '',
        type: ritual?.type || 'Other',
        frequency: ritual?.frequency || 'daily',
        visibility: ritual?.visibility || 'friends',
        icon: ritual?.icon || '✨',
        color: ritual?.color || '#6366f1'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        await onSave(formData);
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            ></div>

            <div className="relative w-full max-w-lg card slide-up max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold">
                        {ritual ? 'Edit Ritual' : 'Create Ritual'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Ritual Name <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="input-field"
                            placeholder="e.g., Code 2 hours, Read 30 pages"
                            required
                            maxLength={100}
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="input-field resize-none h-20"
                            placeholder="Optional description..."
                            maxLength={300}
                        />
                    </div>

                    {/* Icon selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Icon
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {RITUAL_ICONS.map((icon) => (
                                <button
                                    key={icon}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, icon })}
                                    className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all ${formData.icon === icon
                                            ? 'bg-indigo-500/30 ring-2 ring-indigo-500'
                                            : 'bg-white/5 hover:bg-white/10'
                                        }`}
                                >
                                    {icon}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Type and Color */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Category
                            </label>
                            <select
                                value={formData.type}
                                onChange={(e) => {
                                    const type = RITUAL_TYPES.find(t => t.value === e.target.value);
                                    setFormData({
                                        ...formData,
                                        type: e.target.value,
                                        icon: type?.icon || formData.icon,
                                        color: type?.color || formData.color
                                    });
                                }}
                                className="input-field"
                            >
                                {RITUAL_TYPES.map(({ value }) => (
                                    <option key={value} value={value}>{value}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Color
                            </label>
                            <input
                                type="color"
                                value={formData.color}
                                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                className="w-full h-11 rounded-xl cursor-pointer bg-transparent"
                            />
                        </div>
                    </div>

                    {/* Frequency and Visibility */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Frequency
                            </label>
                            <select
                                value={formData.frequency}
                                onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                                className="input-field"
                            >
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Visibility
                            </label>
                            <select
                                value={formData.visibility}
                                onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                                className="input-field"
                            >
                                <option value="private">Private</option>
                                <option value="friends">Friends</option>
                                <option value="public">Public</option>
                            </select>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="btn-secondary flex-1">
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !formData.name}
                            className="btn-primary flex-1 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="spinner w-5 h-5 border-2"></div>
                            ) : (
                                <>
                                    <Check className="w-5 h-5" />
                                    {ritual ? 'Update' : 'Create'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Rituals;
