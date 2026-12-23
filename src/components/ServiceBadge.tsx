import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { getCategoryMeta } from '../constants/categories';
import type { ServiceCategory } from '../types';

interface ServiceBadgeProps {
  category: ServiceCategory;
  size?: number;
}

export function ServiceBadge({ category, size = 44 }: ServiceBadgeProps) {
  const meta = getCategoryMeta(category);
  const iconSize = Math.round(size * 0.52);

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.3),
          backgroundColor: meta.bg,
        },
      ]}
    >
      <MaterialCommunityIcons name={meta.icon} size={iconSize} color={meta.color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
