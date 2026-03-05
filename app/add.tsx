import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/components/useTheme';
import { SubscriptionForm } from '@/components/SubscriptionForm';

export default function AddScreen() {
  const { palette } = useTheme();

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: palette.surface }]}
      edges={['bottom']}
    >
      <SubscriptionForm />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
