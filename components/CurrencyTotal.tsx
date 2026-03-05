import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from './ThemedText';
import { formatCurrency } from '@/utils/currency';
import { CurrencyTotal as CurrencyTotalType } from '@/store/subscriptionStore';
import { Typography } from '@/constants/theme';

type Props = {
  totals: CurrencyTotalType[];
  multiplier?: number;
  compact?: boolean;
  color?: string;
  variant?: keyof typeof Typography;
};

export const CurrencyTotalDisplay: React.FC<Props> = ({
  totals,
  multiplier = 1,
  compact = false,
  color,
  variant = 'displayMedium',
}) => {
  if (totals.length === 0) {
    return (
      <ThemedText variant={variant} color={color}>
        {formatCurrency(0, 'USD', compact)}
      </ThemedText>
    );
  }

  if (totals.length === 1) {
    return (
      <ThemedText variant={variant} color={color}>
        {formatCurrency(totals[0].total * multiplier, totals[0].currency, compact)}
      </ThemedText>
    );
  }

  return (
    <View style={styles.multiRow}>
      {totals.map((t) => (
        <ThemedText key={t.currency} variant={variant} color={color}>
          {formatCurrency(t.total * multiplier, t.currency, compact)}
        </ThemedText>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  multiRow: {
    gap: 2,
  },
});
