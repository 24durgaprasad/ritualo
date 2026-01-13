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
    TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ritualsAPI } from '../services/api';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { Plus, Flame, Edit2, Trash2, Check, X, Eye, EyeOff } from 'lucide-react-native';

const RITUAL_TYPES = ['Study', 'Fitness', 'Work', 'Mental Health', 'Creativity', 'Other'];
const RITUAL_ICONS = ['📚', '💪', '💼', '🧠', '🎨', '✨', '💻', '📖', '🏃', '🧘', '🎯', '📝'];

const RitualsScreen = () => {
    const [rituals, setRituals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingRitual, setEditingRitual] = useState(null);

    const fetchRituals = useCallback(async () => {
        try {
            const res = await ritualsAPI.getAll(false);
            setRituals(res.data.data);
        } catch (error) {
            console.error('Failed to fetch rituals');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchRituals();
    }, [fetchRituals]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchRituals();
    };

    const handleCreate = () => {
        setEditingRitual(null);
        setShowModal(true);
    };

    const handleEdit = (ritual) => {
        setEditingRitual(ritual);
        setShowModal(true);
    };

    const handleDelete = (id) => {
        Alert.alert('Delete Ritual', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await ritualsAPI.delete(id);
                        setRituals(rituals.filter(r => r._id !== id));
                    } catch (error) {
                        Alert.alert('Error', 'Failed to delete');
                    }
                }
            },
        ]);
    };

    const handleSave = async (data) => {
        try {
            if (editingRitual) {
                const res = await ritualsAPI.update(editingRitual._id, data);
                setRituals(rituals.map(r => r._id === editingRitual._id ? res.data.data : r));
            } else {
                const res = await ritualsAPI.create(data);
                setRituals([res.data.data, ...rituals]);
            }
            setShowModal(false);
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to save');
        }
    };

    const handleToggleActive = async (ritual) => {
        try {
            const res = await ritualsAPI.update(ritual._id, { isActive: !ritual.isActive });
            setRituals(rituals.map(r => r._id === ritual._id ? res.data.data : r));
        } catch (error) {
            Alert.alert('Error', 'Failed to update');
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
            <View style={styles.header}>
                <Text style={styles.title}>My Quests</Text>
                <TouchableOpacity style={styles.addButton} onPress={handleCreate}>
                    <Plus color={colors.bgPrimary} size={20} />
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.textPrimary} />
                }
            >
                {rituals.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyEmoji}>🎯</Text>
                        <Text style={styles.emptyTitle}>No quests yet</Text>
                        <Text style={styles.emptySubtext}>Create your first quest</Text>
                        <TouchableOpacity style={styles.emptyButton} onPress={handleCreate}>
                            <Plus color={colors.bgPrimary} size={16} />
                            <Text style={styles.emptyButtonText}>Create Quest</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    rituals.map((ritual) => (
                        <View key={ritual._id} style={[styles.ritualCard, !ritual.isActive && styles.ritualInactive]}>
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
                                <Text style={styles.ritualType}>{ritual.type} • {ritual.frequency}</Text>
                                <View style={styles.statsRow}>
                                    <Text style={styles.stat}>{ritual.currentStreak} current</Text>
                                    <Text style={styles.stat}>{ritual.bestStreak} best</Text>
                                    <Text style={styles.stat}>{ritual.totalCompletions} total</Text>
                                </View>
                            </View>
                            <View style={styles.actions}>
                                <TouchableOpacity onPress={() => handleToggleActive(ritual)}>
                                    {ritual.isActive ? (
                                        <EyeOff color={colors.textMuted} size={18} />
                                    ) : (
                                        <Eye color={colors.textMuted} size={18} />
                                    )}
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => handleEdit(ritual)}>
                                    <Edit2 color={colors.textMuted} size={18} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => handleDelete(ritual._id)}>
                                    <Trash2 color={colors.danger} size={18} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Create/Edit Modal */}
            <RitualModal
                visible={showModal}
                ritual={editingRitual}
                onClose={() => setShowModal(false)}
                onSave={handleSave}
            />
        </SafeAreaView>
    );
};

// Ritual Modal Component
const RitualModal = ({ visible, ritual, onClose, onSave }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        type: 'Other',
        frequency: 'daily',
        visibility: 'friends',
        icon: '✨',
        color: '#6366f1',
    });

    useEffect(() => {
        if (ritual) {
            setFormData({
                name: ritual.name,
                type: ritual.type,
                frequency: ritual.frequency,
                visibility: ritual.visibility,
                icon: ritual.icon,
                color: ritual.color,
            });
        } else {
            setFormData({
                name: '',
                type: 'Other',
                frequency: 'daily',
                visibility: 'friends',
                icon: '✨',
                color: '#6366f1',
            });
        }
    }, [ritual, visible]);

    const handleSubmit = async () => {
        if (!formData.name.trim()) {
            Alert.alert('Error', 'Please enter a name');
            return;
        }
        setLoading(true);
        await onSave(formData);
        setLoading(false);
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.modalOverlay}>
                <View style={styles.modal}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>{ritual ? 'Edit Quest' : 'New Quest'}</Text>
                        <TouchableOpacity onPress={onClose}>
                            <X color={colors.textPrimary} size={20} />
                        </TouchableOpacity>
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Quest name"
                        placeholderTextColor={colors.textMuted}
                        value={formData.name}
                        onChangeText={(text) => setFormData({ ...formData, name: text })}
                    />

                    {/* Icon Selection */}
                    <Text style={styles.label}>Icon</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconScroll}>
                        {RITUAL_ICONS.map((icon) => (
                            <TouchableOpacity
                                key={icon}
                                style={[styles.iconButton, formData.icon === icon && styles.iconSelected]}
                                onPress={() => setFormData({ ...formData, icon })}
                            >
                                <Text style={styles.iconText}>{icon}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {/* Type Selection */}
                    <Text style={styles.label}>Category</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
                        {RITUAL_TYPES.map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[styles.typeButton, formData.type === type && styles.typeSelected]}
                                onPress={() => setFormData({ ...formData, type })}
                            >
                                <Text style={[styles.typeText, formData.type === type && styles.typeTextSelected]}>
                                    {type}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {/* Actions */}
                    <View style={styles.modalActions}>
                        <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                            <Text style={styles.cancelBtnText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} disabled={loading}>
                            {loading ? (
                                <ActivityIndicator color={colors.bgPrimary} size="small" />
                            ) : (
                                <>
                                    <Check color={colors.bgPrimary} size={16} />
                                    <Text style={styles.saveBtnText}>{ritual ? 'Update' : 'Create'}</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bgPrimary },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md },
    title: { fontSize: fontSize.xl, fontWeight: 'bold', color: colors.textPrimary },
    addButton: { backgroundColor: colors.textPrimary, width: 40, height: 40, borderRadius: borderRadius.md, justifyContent: 'center', alignItems: 'center' },

    emptyState: { alignItems: 'center', padding: spacing.xl * 2 },
    emptyEmoji: { fontSize: 48 },
    emptyTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.textPrimary, marginTop: spacing.md },
    emptySubtext: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing.xs },
    emptyButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.textPrimary, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.md, marginTop: spacing.lg },
    emptyButtonText: { color: colors.bgPrimary, fontWeight: '600' },

    ritualCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgCard, margin: spacing.md, marginTop: 0, padding: spacing.md, borderRadius: borderRadius.lg, borderWidth: 1, borderColor: colors.border },
    ritualInactive: { opacity: 0.5 },
    ritualIcon: { width: 50, height: 50, borderRadius: borderRadius.md, justifyContent: 'center', alignItems: 'center' },
    ritualEmoji: { fontSize: 24 },
    ritualInfo: { flex: 1, marginLeft: spacing.md },
    ritualHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    ritualName: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary },
    ritualType: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
    statsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
    stat: { fontSize: fontSize.xs, color: colors.textMuted },
    streakBadge: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: colors.streakOrange, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: borderRadius.full },
    streakText: { fontSize: fontSize.xs, color: '#fff', fontWeight: '600' },
    actions: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
    modal: { backgroundColor: colors.bgCard, borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl, padding: spacing.lg, paddingBottom: spacing.xl },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
    modalTitle: { fontSize: fontSize.lg, fontWeight: 'bold', color: colors.textPrimary },
    input: { backgroundColor: colors.bgSecondary, borderRadius: borderRadius.md, padding: spacing.md, color: colors.textPrimary, fontSize: fontSize.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
    label: { fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm },
    iconScroll: { marginBottom: spacing.md },
    iconButton: { width: 44, height: 44, borderRadius: borderRadius.sm, backgroundColor: colors.bgSecondary, justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm },
    iconSelected: { borderWidth: 2, borderColor: colors.xpBlue },
    iconText: { fontSize: 20 },
    typeScroll: { marginBottom: spacing.lg },
    typeButton: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.md, backgroundColor: colors.bgSecondary, marginRight: spacing.sm },
    typeSelected: { backgroundColor: colors.textPrimary },
    typeText: { color: colors.textMuted, fontSize: fontSize.sm },
    typeTextSelected: { color: colors.bgPrimary },
    modalActions: { flexDirection: 'row', gap: spacing.md },
    cancelBtn: { flex: 1, padding: spacing.md, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
    cancelBtnText: { color: colors.textPrimary, fontSize: fontSize.md, fontWeight: '500' },
    saveBtn: { flex: 1, backgroundColor: colors.textPrimary, padding: spacing.md, borderRadius: borderRadius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
    saveBtnText: { color: colors.bgPrimary, fontSize: fontSize.md, fontWeight: '600' },
});

export default RitualsScreen;
