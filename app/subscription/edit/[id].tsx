import React from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { useTheme } from '@/components/useTheme';
import { SubscriptionForm } from '@/components/SubscriptionForm';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

export default function EditSubscriptionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { palette } = useTheme();
  const subscription = useSubscriptionStore((s) =>
    s.subscriptions.find((sub) => sub.id === id)
  );

  if (!subscription) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText variant="bodyMedium" secondary>
          Subscription not found
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: palette.surface }]}
      edges={['bottom']}
    >
      <SubscriptionForm existing={subscription} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
