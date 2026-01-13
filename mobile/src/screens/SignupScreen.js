import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { Flame, Mail, Lock, User, AtSign, Eye, EyeOff, Zap } from 'lucide-react-native';

const SignupScreen = ({ navigation }) => {
    const { signup } = useAuth();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        email: '',
        password: '',
    });

    const handleSignup = async () => {
        if (!formData.name || !formData.username || !formData.email || !formData.password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            await signup(formData);
            Alert.alert('🎮 Level 1 Unlocked!', '+50 XP Welcome Bonus');
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Signup failed');
        } finally {
            setLoading(false);
        }
    };

    const handleUsernameChange = (text) => {
        const sanitized = text.toLowerCase().replace(/[^a-z0-9_]/g, '');
        setFormData({ ...formData, username: sanitized });
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.content}
            >
                <ScrollView showsVerticalScrollIndicator={false}>
                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <View style={styles.logoBadge}>
                            <Flame color={colors.textPrimary} size={24} />
                        </View>
                        <Text style={styles.logoText}>Ritualo</Text>
                    </View>

                    {/* Form Card */}
                    <View style={styles.card}>
                        <Text style={styles.title}>Start your journey</Text>
                        <View style={styles.xpBonus}>
                            <Zap color={colors.achievementGold} size={14} />
                            <Text style={styles.xpBonusText}>+50 XP welcome bonus</Text>
                        </View>

                        {/* Name Input */}
                        <View style={styles.inputContainer}>
                            <User color={colors.textMuted} size={18} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Name"
                                placeholderTextColor={colors.textMuted}
                                value={formData.name}
                                onChangeText={(text) => setFormData({ ...formData, name: text })}
                            />
                        </View>

                        {/* Username Input */}
                        <View style={styles.inputContainer}>
                            <AtSign color={colors.textMuted} size={18} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="username"
                                placeholderTextColor={colors.textMuted}
                                value={formData.username}
                                onChangeText={handleUsernameChange}
                                autoCapitalize="none"
                            />
                        </View>

                        {/* Email Input */}
                        <View style={styles.inputContainer}>
                            <Mail color={colors.textMuted} size={18} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Email"
                                placeholderTextColor={colors.textMuted}
                                value={formData.email}
                                onChangeText={(text) => setFormData({ ...formData, email: text })}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>

                        {/* Password Input */}
                        <View style={styles.inputContainer}>
                            <Lock color={colors.textMuted} size={18} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Password"
                                placeholderTextColor={colors.textMuted}
                                value={formData.password}
                                onChangeText={(text) => setFormData({ ...formData, password: text })}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                {showPassword ? (
                                    <EyeOff color={colors.textMuted} size={18} />
                                ) : (
                                    <Eye color={colors.textMuted} size={18} />
                                )}
                            </TouchableOpacity>
                        </View>

                        {/* Signup Button */}
                        <TouchableOpacity
                            style={styles.button}
                            onPress={handleSignup}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={colors.bgPrimary} />
                            ) : (
                                <Text style={styles.buttonText}>Create Account</Text>
                            )}
                        </TouchableOpacity>

                        {/* Login Link */}
                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Already playing? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                                <Text style={styles.footerLink}>Sign in</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.bgPrimary,
    },
    content: {
        flex: 1,
        padding: spacing.lg,
        justifyContent: 'center',
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.xl,
        marginTop: spacing.xl,
    },
    logoBadge: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.md,
        backgroundColor: colors.xpBlue,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    logoText: {
        fontSize: fontSize.xl,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    card: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border,
    },
    title: {
        fontSize: fontSize.xl,
        fontWeight: 'bold',
        color: colors.textPrimary,
        textAlign: 'center',
        marginBottom: spacing.xs,
    },
    xpBonus: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.lg,
    },
    xpBonusText: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
        marginLeft: spacing.xs,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.bgSecondary,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.border,
        paddingHorizontal: spacing.md,
        marginBottom: spacing.md,
    },
    inputIcon: {
        marginRight: spacing.sm,
    },
    input: {
        flex: 1,
        height: 48,
        color: colors.textPrimary,
        fontSize: fontSize.md,
    },
    button: {
        backgroundColor: colors.textPrimary,
        borderRadius: borderRadius.md,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: spacing.sm,
    },
    buttonText: {
        color: colors.bgPrimary,
        fontSize: fontSize.md,
        fontWeight: '600',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: spacing.lg,
    },
    footerText: {
        color: colors.textMuted,
        fontSize: fontSize.sm,
    },
    footerLink: {
        color: colors.textPrimary,
        fontSize: fontSize.sm,
        fontWeight: '500',
    },
});

export default SignupScreen;
