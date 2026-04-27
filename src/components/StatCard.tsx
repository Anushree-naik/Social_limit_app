import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Colors, Radius, Shadow, Typography} from '../theme';

interface Props {
  value: string;
  label: string;
  sub?: string;
  accent?: string;
}

export function StatCard({value, label, sub, accent = Colors.primary}: Props) {
  return (
    <View style={styles.card}>
      <Text style={[styles.value, {color: accent}]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    ...Shadow.sm,
  },
  value: {
    fontSize: 22,
    ...Typography.displayBold,
    letterSpacing: -0.5,
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  sub: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
});
