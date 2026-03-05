import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategoryById } from '@/constants/categories';
import { ThemedText } from './ThemedText';
import { Spacing, Radius } from '@/constants/theme';

type Props = {
  categoryId: string;
  size?: 'sm' | 'md';
  showLabel?: boolean;
};

export const CategoryBadge: React.FC<Props> = ({
  categoryId,
  size = 'md',
  showLabel = false,
}) => {
  const category = getCategoryById(categoryId);
  const iconSize = size === 'sm' ? 12 : 16;
  const containerSize = size === 'sm' ? 28 : 36;

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: category.color + '22',
            width: containerSize,
            height: containerSize,
            borderRadius: containerSize / 2,
          },
        ]}
      >
        <Ionicons
          name={category.icon as any}
          size={iconSize}
          color={category.color}
        />
      </View>
      {showLabel && (
        <ThemedText variant="labelMedium" secondary style={styles.label}>
          {category.label}
        </ThemedText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    textAlign: 'center',
  },
});
