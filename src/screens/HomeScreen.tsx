import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {format} from 'date-fns';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';

import {ProgressRing} from '../components/ProgressRing';
import {WeeklyChart} from '../components/WeeklyChart';
import {StatCard} from '../components/StatCard';
import {useAppStore} from '../store/useAppStore';
import {
  MOCK_WEEKLY_STEPS,
  MOCK_TODAY_INDEX,
  MOCK_WEEKLY_TOTAL_STEPS,
  MOCK_SCREEN_TIME_SAVED_HRS,
  MOCK_PROGRESS,
} from '../mock/data';
import {Colors, Spacing, Radius, Shadow, Typography} from '../theme';
import type {RootStackParamList} from '../types';

export function HomeScreen() {
  const {profile, blockedApps, progress} = useAppStore();
  const rootNav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Frontend phase: fall back to mock data when no real progress yet
  const activeProgress = progress ?? MOCK_PROGRESS;
  const steps = activeProgress.steps_today;
  const goal = profile?.daily_step_goal ?? activeProgress.goal;
  const percentage = activeProgress.percentage;
  const isUnlocked = activeProgress.lock_state === 'UNLOCKED';

  const ringColor = isUnlocked ? Colors.success : Colors.primary;
  const ringBg = isUnlocked ? Colors.successLight : Colors.primaryLight;

  const greeting = getGreeting();
  const displayName = profile?.display_name ?? 'Walker';
  const dateLabel = format(new Date(), 'EEEE, MMM d');

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={() => {}} tintColor={Colors.primary} />
        }>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.displayName}>{displayName}</Text>
            <Text style={styles.dateLabel}>{dateLabel}</Text>
          </View>
          <View style={[styles.lockChip, {backgroundColor: isUnlocked ? Colors.successLight : Colors.lockedLight}]}>
            <Text style={[styles.lockChipText, {color: isUnlocked ? Colors.success : Colors.locked}]}>
              {isUnlocked ? '🔓 Unlocked' : '🔒 Locked'}
            </Text>
          </View>
        </View>

        {/* Progress ring */}
        <View style={styles.ringSection}>
          <ProgressRing
            percentage={percentage}
            size={220}
            strokeWidth={20}
            color={ringColor}
            backgroundColor={ringBg}
            stepsToday={steps}
            goal={goal}
          />
          <Text style={styles.greetingMsg}>
            {isUnlocked
              ? `${greeting}, ${displayName}! You've reached your goal 🎉`
              : `${greeting}, ${displayName}! Keep walking 💪`}
          </Text>
        </View>

        {/* Weekly chart */}
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>This week</Text>
          <WeeklyChart
            data={MOCK_WEEKLY_STEPS}
            todayIndex={MOCK_TODAY_INDEX}
            height={130}
            width={undefined}
          />
        </View>

        {/* Stat cards */}
        <View style={styles.statsRow}>
          <StatCard
            value={MOCK_WEEKLY_TOTAL_STEPS.toLocaleString()}
            label="steps clocked"
            sub="this week"
            accent={Colors.primary}
          />
          <StatCard
            value={`${MOCK_SCREEN_TIME_SAVED_HRS} hrs`}
            label="unplugged from"
            sub="socials this week"
            accent={Colors.success}
          />
        </View>

        {/* Blocked apps */}
        <View style={styles.appsSection}>
          <View style={styles.appsHeader}>
            <Text style={styles.sectionTitle}>Limited apps ({blockedApps.length})</Text>
            <TouchableOpacity onPress={() => rootNav.navigate('AppSelection', {mode: 'edit'})}>
              <Text style={styles.editLink}>Edit</Text>
            </TouchableOpacity>
          </View>
          {blockedApps.length === 0 ? (
            <TouchableOpacity
              style={styles.addAppsEmpty}
              onPress={() => rootNav.navigate('AppSelection', {mode: 'edit'})}>
              <Text style={styles.addAppsText}>+ Add apps to limit</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.appPills}>
              {blockedApps.slice(0, 8).map(app => (
                <View
                  key={app.id}
                  style={[styles.pill, {backgroundColor: isUnlocked ? Colors.successLight : Colors.primaryLight}]}>
                  <Text style={[styles.pillText, {color: isUnlocked ? Colors.success : Colors.primary}]}>
                    {app.app_display_name}
                  </Text>
                </View>
              ))}
              {blockedApps.length > 8 && (
                <View style={[styles.pill, {backgroundColor: Colors.borderLight}]}>
                  <Text style={[styles.pillText, {color: Colors.textMuted}]}>
                    +{blockedApps.length - 8} more
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) {return 'Good morning';}
  if (h < 17) {return 'Good afternoon';}
  return 'Good evening';
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.bg},
  scroll: {paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: 32, gap: 20},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  displayName: {
    fontSize: 26,
    ...Typography.displayBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  dateLabel: {fontSize: 14, color: Colors.textSecondary, marginTop: 2, fontWeight: '500'},
  lockChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
  },
  lockChipText: {fontSize: 13, fontWeight: '700'},
  ringSection: {alignItems: 'center', gap: 2},
  greetingMsg: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: Spacing.xl,
    marginTop: 8,
  },
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: 16,
    ...Shadow.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  statsRow: {flexDirection: 'row', gap: Spacing.sm},
  appsSection: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: 16,
    ...Shadow.sm,
  },
  appsHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12},
  editLink: {fontSize: 14, color: Colors.primary, fontWeight: '600'},
  addAppsEmpty: {
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    borderStyle: 'dashed',
  },
  addAppsText: {color: Colors.primary, fontWeight: '600', fontSize: 15},
  appPills: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  pill: {paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full},
  pillText: {fontSize: 13, fontWeight: '600'},
});
