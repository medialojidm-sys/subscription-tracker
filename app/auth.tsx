import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/useTheme';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Spacing, Radius, Shadow } from '@/constants/theme';
import { useAuthStore } from '@/store/authStore';
import { safeGoBack } from '@/utils/navigation';

type Mode = 'sign_in' | 'sign_up';

export default function AuthScreen() {
  const { palette } = useTheme();
  const localSignIn = useAuthStore((s) => s.localSignIn);
  const localSignUp = useAuthStore((s) => s.localSignUp);

  const [mode, setMode] = useState<Mode>('sign_in');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const isSignUp = mode === 'sign_up';

  const validate = (): boolean => {
    if (!username.trim()) {
      Alert.alert('Required', 'Please enter a username.');
      return false;
    }
    if (!password.trim()) {
      Alert.alert('Required', 'Please enter a password.');
      return false;
    }
    if (isSignUp && password !== confirmPassword) {
      Alert.alert('Mismatch', 'Passwords do not match.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      if (isSignUp) {
        await localSignUp(username.trim(), password, email.trim());
        safeGoBack();
      } else {
        await localSignIn(username.trim(), password);
        safeGoBack();
      }
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: palette.surfaceSecondary,
      borderColor: palette.border,
      color: palette.text,
    },
  ];

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.safe}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Hero */}
            <View style={styles.hero}>
              <View
                style={[styles.iconCircle, { backgroundColor: palette.primaryLight }]}
              >
                <Ionicons name="person-circle-outline" size={48} color={palette.primary} />
              </View>
              <ThemedText variant="displayMedium">
                {isSignUp ? 'Create Account' : 'Welcome Back'}
              </ThemedText>
              <ThemedText variant="bodyMedium" secondary style={{ textAlign: 'center' }}>
                {isSignUp
                  ? 'Create an account to personalize your experience'
                  : 'Sign in to access your profile'}
              </ThemedText>
            </View>

            {/* Form */}
            <View
              style={[
                styles.formCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
                Shadow.sm,
              ]}
            >
              <View style={styles.field}>
                <ThemedText variant="labelLarge" style={styles.label}>
                  Username
                </ThemedText>
                <View style={[inputStyle, styles.inputRow]}>
                  <Ionicons name="person-outline" size={18} color={palette.textTertiary} />
                  <TextInput
                    style={[styles.inputText, { color: palette.text }]}
                    placeholder="Enter username"
                    placeholderTextColor={palette.textTertiary}
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {isSignUp && (
                <View style={styles.field}>
                  <ThemedText variant="labelLarge" style={styles.label}>
                    Email (optional)
                  </ThemedText>
                  <View style={[inputStyle, styles.inputRow]}>
                    <Ionicons name="mail-outline" size={18} color={palette.textTertiary} />
                    <TextInput
                      style={[styles.inputText, { color: palette.text }]}
                      placeholder="you@example.com"
                      placeholderTextColor={palette.textTertiary}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>
              )}

              <View style={styles.field}>
                <ThemedText variant="labelLarge" style={styles.label}>
                  Password
                </ThemedText>
                <View style={[inputStyle, styles.inputRow]}>
                  <Ionicons name="lock-closed-outline" size={18} color={palette.textTertiary} />
                  <TextInput
                    style={[styles.inputText, { color: palette.text }]}
                    placeholder="Enter password"
                    placeholderTextColor={palette.textTertiary}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <Pressable onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={palette.textTertiary}
                    />
                  </Pressable>
                </View>
              </View>

              {isSignUp && (
                <View style={styles.field}>
                  <ThemedText variant="labelLarge" style={styles.label}>
                    Confirm Password
                  </ThemedText>
                  <View style={[inputStyle, styles.inputRow]}>
                    <Ionicons name="lock-closed-outline" size={18} color={palette.textTertiary} />
                    <TextInput
                      style={[styles.inputText, { color: palette.text }]}
                      placeholder="Re-enter password"
                      placeholderTextColor={palette.textTertiary}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                  </View>
                </View>
              )}

              <Pressable
                onPress={handleSubmit}
                disabled={loading}
                style={[
                  styles.submitBtn,
                  { backgroundColor: palette.primary, opacity: loading ? 0.7 : 1 },
                ]}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <ThemedText variant="labelLarge" color="#fff">
                    {isSignUp ? 'Create Account' : 'Sign In'}
                  </ThemedText>
                )}
              </Pressable>
            </View>

            {/* Demo hint */}
            {!isSignUp && (
              <View
                style={[
                  styles.demoHint,
                  { backgroundColor: palette.primaryLight, borderColor: palette.primary + '30' },
                ]}
              >
                <Ionicons name="information-circle-outline" size={18} color={palette.primary} />
                <ThemedText variant="bodySmall" color={palette.primary}>
                  Demo account: username <ThemedText variant="labelMedium" color={palette.primary}>admin</ThemedText> / password <ThemedText variant="labelMedium" color={palette.primary}>admin</ThemedText>
                </ThemedText>
              </View>
            )}

            {/* Toggle */}
            <View style={styles.toggleRow}>
              <ThemedText variant="bodyMedium" secondary>
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}
              </ThemedText>
              <Pressable onPress={() => setMode(isSignUp ? 'sign_in' : 'sign_up')}>
                <ThemedText variant="labelLarge" color={palette.primary}>
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </ThemedText>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  formCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  field: {
    gap: Spacing.sm,
  },
  label: {
    paddingLeft: Spacing.xs,
  },
  input: {
    height: 50,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  inputText: {
    flex: 1,
    fontSize: 15,
    height: '100%',
  },
  submitBtn: {
    height: 52,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  demoHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
  },
});
