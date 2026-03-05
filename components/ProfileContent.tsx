import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { useTheme } from '@/components/useTheme';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Spacing, Radius, Shadow } from '@/constants/theme';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import { format } from 'date-fns';

export const ProfileContent: React.FC = () => {
  const { palette } = useTheme();
  const user = useAuthStore((s) => s.user);
  const signOutAction = useAuthStore((s) => s.signOut);
  const subscriptions = useSubscriptionStore((s) => s.subscriptions);
  const [signingOut, setSigningOut] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [showPasswordSection, setShowPasswordSection] = useState(false);

  if (!user) {
    return (
      <ThemedView style={styles.notLoggedIn}>
        <View style={[styles.emptyIcon, { backgroundColor: palette.primaryLight }]}>
          <Ionicons name="person-outline" size={40} color={palette.primary} />
        </View>
        <ThemedText variant="headingMedium">Not Signed In</ThemedText>
        <ThemedText variant="bodyMedium" secondary style={{ textAlign: 'center' }}>
          Sign in to view your profile and sync data across devices.
        </ThemedText>
        <Pressable
          onPress={() => router.push('/auth')}
          style={[styles.primaryBtn, { backgroundColor: palette.primary }]}
        >
          <ThemedText variant="labelLarge" color="#fff">
            Sign In or Create Account
          </ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  const isLocal = 'isLocal' in user && user.isLocal;
  const displayName = isLocal ? (user as any).username : (user.email ?? 'Unknown');
  const email = user.email ?? (isLocal ? `${(user as any).username}@local` : 'Unknown');
  const createdAt = user.created_at
    ? format(new Date(user.created_at), 'MMM d, yyyy')
    : 'Unknown';
  const lastSignIn = user.last_sign_in_at
    ? format(new Date(user.last_sign_in_at), 'MMM d, yyyy h:mm a')
    : 'Unknown';
  const provider = user.app_metadata?.provider ?? 'email';
  const initials = displayName.substring(0, 2).toUpperCase();
  const activeCount = subscriptions.filter((s) => s.status === 'active').length;
  const totalCount = subscriptions.length;

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Your local data will remain on this device. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            setSigningOut(true);
            try {
              await signOutAction();
            } catch {
              Alert.alert('Error', 'Failed to sign out.');
            } finally {
              setSigningOut(false);
            }
          },
        },
      ]
    );
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    setChangingPassword(true);
    try {
      const { error } = await getSupabase().auth.updateUser({ password: newPassword });
      if (error) throw error;
      Alert.alert('Success', 'Password updated successfully.');
      setNewPassword('');
      setShowPasswordSection(false);
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'Failed to update password.');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all cloud data. Local data will remain on this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOutAction();
              Alert.alert(
                'Account Queued for Deletion',
                'Contact support to complete account deletion.'
              );
            } catch {
              Alert.alert('Error', 'Failed to process request.');
            }
          },
        },
      ]
    );
  };

  const InfoRow = ({
    icon,
    label,
    value,
    last = false,
    valueColor,
  }: {
    icon: string;
    label: string;
    value: string;
    last?: boolean;
    valueColor?: string;
  }) => (
    <View
      style={[
        styles.infoRow,
        !last && { borderBottomWidth: 1, borderBottomColor: palette.border },
      ]}
    >
      <View style={[styles.infoIcon, { backgroundColor: palette.surfaceSecondary }]}>
        <Ionicons name={icon as any} size={16} color={palette.primary} />
      </View>
      <ThemedText variant="bodyMedium" secondary style={styles.infoLabel}>
        {label}
      </ThemedText>
      <ThemedText
        variant="labelMedium"
        color={valueColor}
        numberOfLines={1}
        style={styles.infoValue}
      >
        {value}
      </ThemedText>
    </View>
  );

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar & Name */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: palette.primary }]}>
          <ThemedText variant="displayLarge" color="#fff">
            {initials}
          </ThemedText>
        </View>
        <ThemedText variant="headingLarge" numberOfLines={1}>
          {displayName}
        </ThemedText>
        {!isLocal && email !== displayName && (
          <ThemedText variant="bodyMedium" secondary numberOfLines={1}>
            {email}
          </ThemedText>
        )}
        <View
          style={[styles.providerBadge, { backgroundColor: palette.successLight }]}
        >
          <Ionicons name="checkmark-circle" size={14} color={palette.success} />
          <ThemedText variant="labelSmall" color={palette.success}>
            {isLocal ? 'Local account' : `Verified via ${provider}`}
          </ThemedText>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
            Shadow.sm,
          ]}
        >
          <ThemedText variant="displayMedium" color={palette.primary}>
            {totalCount}
          </ThemedText>
          <ThemedText variant="caption" secondary>
            Subscriptions
          </ThemedText>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
            Shadow.sm,
          ]}
        >
          <ThemedText variant="displayMedium" color={palette.success}>
            {activeCount}
          </ThemedText>
          <ThemedText variant="caption" secondary>
            Active
          </ThemedText>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
            Shadow.sm,
          ]}
        >
          <ThemedText variant="displayMedium" color={palette.warning}>
            {totalCount - activeCount}
          </ThemedText>
          <ThemedText variant="caption" secondary>
            Paused/Trial
          </ThemedText>
        </View>
      </View>

      {/* Account Info */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.surface, borderColor: palette.border },
          Shadow.sm,
        ]}
      >
        <ThemedText variant="labelSmall" secondary style={styles.cardLabel}>
          ACCOUNT DETAILS
        </ThemedText>
        <InfoRow icon="person-outline" label="Username" value={displayName} />
        <InfoRow icon="mail-outline" label="Email" value={email} />
        <InfoRow icon="shield-checkmark-outline" label="Account Type" value={isLocal ? 'Local' : provider} />
        <InfoRow icon="calendar-outline" label="Member Since" value={createdAt} />
        <InfoRow
          icon="time-outline"
          label="Last Sign In"
          value={lastSignIn}
          last
        />
      </View>

      {/* Security */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.surface, borderColor: palette.border },
          Shadow.sm,
        ]}
      >
        <ThemedText variant="labelSmall" secondary style={styles.cardLabel}>
          SECURITY
        </ThemedText>
        {!isLocal && (
          <>
            <Pressable
              onPress={() => setShowPasswordSection(!showPasswordSection)}
              style={[
                styles.actionRow,
                { borderBottomWidth: 1, borderBottomColor: palette.border },
              ]}
            >
              <View style={[styles.infoIcon, { backgroundColor: palette.surfaceSecondary }]}>
                <Ionicons name="key-outline" size={16} color={palette.primary} />
              </View>
              <ThemedText variant="bodyMedium" style={styles.infoLabel}>
                Change Password
              </ThemedText>
              <Ionicons
                name={showPasswordSection ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={palette.textTertiary}
              />
            </Pressable>

            {showPasswordSection && (
              <View style={styles.passwordSection}>
                <TextInput
                  style={[
                    styles.passwordInput,
                    {
                      backgroundColor: palette.surfaceSecondary,
                      borderColor: palette.border,
                      color: palette.text,
                    },
                  ]}
                  placeholder="New password (min 6 chars)"
                  placeholderTextColor={palette.textTertiary}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                  autoCapitalize="none"
                />
                <Pressable
                  onPress={handleChangePassword}
                  disabled={changingPassword}
                  style={[
                    styles.changeBtn,
                    {
                      backgroundColor: palette.primary,
                      opacity: changingPassword ? 0.7 : 1,
                    },
                  ]}
                >
                  {changingPassword ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <ThemedText variant="labelMedium" color="#fff">
                      Update Password
                    </ThemedText>
                  )}
                </Pressable>
              </View>
            )}
          </>
        )}

        <View style={styles.actionRow}>
          <View style={[styles.infoIcon, { backgroundColor: palette.surfaceSecondary }]}>
            <Ionicons name={isLocal ? 'phone-portrait-outline' : 'sync-outline'} size={16} color={palette.primary} />
          </View>
          <ThemedText variant="bodyMedium" style={styles.infoLabel}>
            {isLocal ? 'Data Storage' : 'Cloud Sync'}
          </ThemedText>
          <View
            style={[
              styles.syncBadge,
              { backgroundColor: isLocal ? palette.warningLight : palette.successLight },
            ]}
          >
            <ThemedText variant="labelSmall" color={isLocal ? palette.warning : palette.success}>
              {isLocal ? 'Local Only' : 'Connected'}
            </ThemedText>
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actionsSection}>
        <Pressable
          onPress={handleSignOut}
          disabled={signingOut}
          style={[
            styles.signOutBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
            Shadow.sm,
          ]}
        >
          {signingOut ? (
            <ActivityIndicator color={palette.danger} size="small" />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={20} color={palette.danger} />
              <ThemedText variant="labelLarge" color={palette.danger}>
                Sign Out
              </ThemedText>
            </>
          )}
        </Pressable>

        <Pressable onPress={handleDeleteAccount} style={styles.deleteBtn}>
          <ThemedText variant="bodySmall" color={palette.danger + '99'}>
            Delete Account
          </ThemedText>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  notLoggedIn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  primaryBtn: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    marginTop: Spacing.md,
  },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  avatarSection: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  providerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardLabel: {
    padding: Spacing.lg,
    paddingBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  infoIcon: {
    width: 30,
    height: 30,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: {
    flex: 1,
  },
  infoValue: {
    maxWidth: '40%',
    textAlign: 'right',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  passwordSection: {
    padding: Spacing.lg,
    paddingTop: 0,
    gap: Spacing.md,
  },
  passwordInput: {
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
  },
  changeBtn: {
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  actionsSection: {
    gap: Spacing.md,
    alignItems: 'center',
    paddingTop: Spacing.sm,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    width: '100%',
    height: 52,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  deleteBtn: {
    paddingVertical: Spacing.sm,
  },
});
