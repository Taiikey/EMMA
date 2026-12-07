import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { STATUS_META } from '../constants/eventConstants';

export default function StatusBadge({ status, size = 'md' }) {
  const meta = STATUS_META[status] || STATUS_META.Upcoming;
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        isSmall && styles.badgeSmall,
        {
          backgroundColor: meta.backgroundColor,
          borderColor: meta.borderColor,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: meta.dotColor }]} />
      <Text
        style={[
          styles.label,
          isSmall && styles.labelSmall,
          { color: meta.textColor },
        ]}
      >
        {meta.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    gap: 6,
  },
  badgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
  labelSmall: {
    fontSize: 11,
  },
});
