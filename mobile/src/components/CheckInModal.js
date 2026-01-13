import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    Image,
    ActivityIndicator,
    Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { checkInsAPI } from '../services/api';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { X, Camera, Upload, Zap } from 'lucide-react-native';

const CheckInModal = ({ visible, ritual, onClose, onComplete }) => {
    const [image, setImage] = useState(null);
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please allow access to your photos');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please allow access to your camera');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleSubmit = async () => {
        if (!image) {
            Alert.alert('Error', 'Please add a proof photo');
            return;
        }

        setLoading(true);
        try {
            await checkInsAPI.create({
                ritualId: ritual._id,
                imageUri: image,
                note,
            });
            onComplete();
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to check in');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setImage(null);
        setNote('');
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modal}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerLeft}>
                            <View style={[styles.ritualIcon, { backgroundColor: `${ritual?.color}30` }]}>
                                <Text style={styles.ritualEmoji}>{ritual?.icon}</Text>
                            </View>
                            <View>
                                <Text style={styles.ritualName}>{ritual?.name}</Text>
                                <View style={styles.xpRow}>
                                    <Zap color={colors.achievementGold} size={12} />
                                    <Text style={styles.xpText}>+25 XP</Text>
                                </View>
                            </View>
                        </View>
                        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                            <X color={colors.textPrimary} size={20} />
                        </TouchableOpacity>
                    </View>

                    {/* Image Section */}
                    {image ? (
                        <View style={styles.imagePreview}>
                            <Image source={{ uri: image }} style={styles.previewImage} />
                            <TouchableOpacity
                                style={styles.removeImage}
                                onPress={() => setImage(null)}
                            >
                                <X color={colors.textPrimary} size={16} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.imageButtons}>
                            <TouchableOpacity style={styles.imageButton} onPress={takePhoto}>
                                <Camera color={colors.textPrimary} size={24} />
                                <Text style={styles.imageButtonText}>Camera</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                                <Upload color={colors.textPrimary} size={24} />
                                <Text style={styles.imageButtonText}>Gallery</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Note */}
                    <TextInput
                        style={styles.noteInput}
                        placeholder="Add a note (optional)"
                        placeholderTextColor={colors.textMuted}
                        value={note}
                        onChangeText={setNote}
                        multiline
                        maxLength={500}
                    />

                    {/* Action Buttons */}
                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.submitButton, !image && styles.submitDisabled]}
                            onPress={handleSubmit}
                            disabled={loading || !image}
                        >
                            {loading ? (
                                <ActivityIndicator color={colors.bgPrimary} size="small" />
                            ) : (
                                <>
                                    <Upload color={colors.bgPrimary} size={16} />
                                    <Text style={styles.submitText}>Complete</Text>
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
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    modal: {
        backgroundColor: colors.bgCard,
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
        padding: spacing.lg,
        paddingBottom: spacing.xl,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: spacing.lg,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ritualIcon: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    ritualEmoji: { fontSize: 20 },
    ritualName: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary },
    xpRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    xpText: { fontSize: fontSize.xs, color: colors.textMuted },
    closeButton: {
        padding: spacing.sm,
        borderRadius: borderRadius.sm,
    },
    imageButtons: {
        flexDirection: 'row',
        gap: spacing.md,
        marginBottom: spacing.md,
    },
    imageButton: {
        flex: 1,
        backgroundColor: colors.bgSecondary,
        padding: spacing.lg,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderStyle: 'dashed',
    },
    imageButtonText: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        marginTop: spacing.sm,
    },
    imagePreview: {
        marginBottom: spacing.md,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
    },
    previewImage: {
        width: '100%',
        height: 200,
        borderRadius: borderRadius.md,
    },
    removeImage: {
        position: 'absolute',
        top: spacing.sm,
        right: spacing.sm,
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: spacing.sm,
        borderRadius: borderRadius.sm,
    },
    noteInput: {
        backgroundColor: colors.bgSecondary,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        color: colors.textPrimary,
        fontSize: fontSize.md,
        minHeight: 80,
        textAlignVertical: 'top',
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
    },
    actions: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    cancelButton: {
        flex: 1,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
    },
    cancelText: {
        color: colors.textPrimary,
        fontSize: fontSize.md,
        fontWeight: '500',
    },
    submitButton: {
        flex: 1,
        backgroundColor: colors.textPrimary,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xs,
    },
    submitDisabled: {
        opacity: 0.5,
    },
    submitText: {
        color: colors.bgPrimary,
        fontSize: fontSize.md,
        fontWeight: '600',
    },
});

export default CheckInModal;
