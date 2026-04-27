import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {format, startOfWeek, addDays} from 'date-fns';
import {WeeklyChart} from '../components/WeeklyChart';
import {Colors, Spacing, Radius, Shadow, Typography} from '../theme';
import {
  MOCK_WEEKLY_STEPS,
  MOCK_TODAY_INDEX,
  MOCK_STREAK_DAYS,
  MOCK_BEST_DAY_STEPS,
  MOCK_AVG_STEPS,
  MOCK_WEEKLY_TOTAL_STEPS,
} from '../mock/data';

const today = new Date();
const weekStart = startOfWeek(today, {weekStartsOn: 0});
const weekEnd = addDays(weekStart, 6);
const weekRange = `${format(weekStart, 'MMM d')} – ${format(weekEnd, 'MMM d')}`;

const STREAK_BADGES = [
  {label: 'Current streak', value: `${MOCK_STREAK_DAYS} days`, emoji: '🔥', accent: Colors.locked},
  {label: 'Weekly avg', value: `${MOCK_AVG_STEPS.toLocaleString()}`, emoji: '📊', accent: Colors.primary},
  {label: 'Best day', value: `${MOCK_BEST_DAY_STEPS.toLocaleString()}`, emoji: '⭐', accent: '#FBBF24'},
];

export function ActivityScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Activity</Text>
          <Text style={styles.range}>{weekRange}</Text>
        </View>

        {/* Weekly total */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total steps this week</Text>
          <Text style={styles.totalValue}>{MOCK_WEEKLY_TOTAL_STEPS.toLocaleString()}</Text>
          <Text style={styles.totalSub}>+18% vs last week</Text>
        </View>

        {/* Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>Daily breakdown</Text>
          <WeeklyChart
            data={MOCK_WEEKLY_STEPS}
            todayIndex={MOCK_TODAY_INDEX}
            height={160}
            width={undefined}
          />
        </View>

        {/* Stats badges */}
        <View style={styles.badgesRow}>
          {STREAK_BADGES.map(b => (
            <View key={b.label} style={styles.badge}>
              <Text style={styles.badgeEmoji}>{b.emoji}</Text>
              <Text style={[styles.badgeValue, {color: b.accent}]}>{b.value}</Text>
              <Text style={styles.badgeLabel}>{b.label}</Text>
            </View>
          ))}
        </View>

        {/* Daily list */}
        <View style={styles.dayListCard}>
          <Text style={styles.sectionTitle}>Day by day</Text>
          {MOCK_WEEKLY_STEPS.map((d, i) => {
            const dayDate = addDays(weekStart, i);
            const isToday = i === MOCK_TODAY_INDEX;
            const isFuture = i > MOCK_TODAY_INDEX;
            const pct = d.steps > 0 ? Math.min(Math.round((d.steps / 700) * 100), 100) : 0;
            return (
              <View key={d.day} style={[styles.dayRow, isToday && styles.dayRowToday]}>
                <View style={styles.dayLeft}>
                  <Text style={[styles.dayName, isToday && styles.dayNameToday]}>
                    {format(dayDate, 'EEE')}
                    {isToday ? ' (Today)' : ''}
                  </Text>
                  <Text style={styles.dayDate}>{format(dayDate, 'MMM d')}</Text>
                </View>
                <View style={styles.dayBar}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${pct}%`,
                          backgroundColor: isFuture
                            ? Colors.borderLight
                            : pct >= 100
                            ? Colors.success
                            : Colors.primary,
                        },
                      ]}
                    />
                  </View>
                </View>
                <Text style={[styles.daySteps, isFuture && {color: Colors.textMuted}]}>
                  {isFuture ? '—' : d.steps.toLocaleString()}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.bg},
  scroll: {paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: 32, gap: Spacing.lg},
  header: {gap: 4},
  title: {fontSize: 28, ...Typography.displayBold, color: Colors.textPrimary, letterSpacing: -0.5},
  range: {fontSize: 14, color: Colors.textSecondary},
  totalCard: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.xl,
    padding: 20,
    gap: 4,
  },
  totalLabel: {fontSize: 13, fontWeight: '600', color: Colors.primary, textTransform: 'uppercase'},
  totalValue: {fontSize: 40, ...Typography.displayBold, color: Colors.primaryDark, letterSpacing: -1},
  totalSub: {fontSize: 13, color: Colors.primary, fontWeight: '500'},
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: 16,
    ...Shadow.sm,
  },
  sectionTitle: {fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12},
  badgesRow: {flexDirection: 'row', gap: Spacing.sm},
  badge: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 14,
    alignItems: 'center',
    gap: 4,
    ...Shadow.sm,
  },
  badgeEmoji: {fontSize: 22},
  badgeValue: {fontSize: 18, ...Typography.displayBold, letterSpacing: -0.5},
  badgeLabel: {fontSize: 11, color: Colors.textMuted, fontWeight: '500', textAlign: 'center'},
  dayListCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: 16,
    ...Shadow.sm,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  dayRowToday: {backgroundColor: Colors.primaryLight, marginHorizontal: -4, paddingHorizontal: 4, borderRadius: Radius.sm},
  dayLeft: {width: 72},
  dayName: {fontSize: 13, fontWeight: '700', color: Colors.textPrimary},
  dayNameToday: {color: Colors.primary},
  dayDate: {fontSize: 11, color: Colors.textMuted},
  dayBar: {flex: 1},
  barTrack: {
    height: 6,
    backgroundColor: Colors.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {height: '100%', borderRadius: 3},
  daySteps: {fontSize: 13, fontWeight: '600', color: Colors.textPrimary, width: 56, textAlign: 'right'},
});
