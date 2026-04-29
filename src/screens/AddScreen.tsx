import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppStore} from '../store/useAppStore';
import {FRONTEND_DEMO_MODE} from '../mock/data';
import {updateStepGoal} from '../services/auth';
import {removeBlockedApp} from '../services/blockedApps';
import {GOAL_PRESETS, type GoalPreset, type RootStackParamList} from '../types';
import {Colors, Spacing, Radius, Shadow} from '../theme';

const GOAL_META: Record<GoalPreset, {label: string; emoji: string}> = {
  200: {label: '200 steps', emoji: '🐢'},
  700: {label: '700 steps', emoji: '👣'},
  2000: {label: '2,000 steps', emoji: '🚶'},
  5000: {label: '5,000 steps', emoji: '🏃'},
  7000: {label: '7,000 steps', emoji: '⚡️'},
  10000: {label: '10,000 steps', emoji: '🏆'},
};

export function AddScreen() {
  const rootNav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {profile, session, blockedApps, setProfile, setBlockedApps} = useAppStore();
  const [showGoalPicker, setShowGoalPicker] = useState(false);

  const currentGoal = profile?.daily_step_goal;

  async function handleGoalSelect(goal: GoalPreset) {
    if (!profile) {return;}
    if (!FRONTEND_DEMO_MODE && session?.user?.id) {
      try {
        await updateStepGoal(session.user.id, goal);
      } catch (e) {
        console.warn('[SocialLimit] updateStepGoal', e);
      }
    }
    setProfile({...profile, daily_step_goal: goal});
    setShowGoalPicker(false);
  }

  function removeApp(appId: string) {
    Alert.alert('Remove app?', 'This app will no longer be limited.', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          if (!FRONTEND_DEMO_MODE && session?.user?.id) {
            try {
              await removeBlockedApp(appId);
            } catch (e) {
              console.warn('[SocialLimit] removeBlockedApp', e);
            }
          }
          setBlockedApps(blockedApps.filter(a => a.id !== appId));
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Manage Limits</Text>
        <Text style={styles.subtitle}>Edit your blocked apps and daily step goal.</Text>

        {/* Blocked apps section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Limited apps</Text>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => rootNav.navigate('AppSelection', {mode: 'edit'})}>
              <Text style={styles.addBtnText}>+ Add apps</Text>
            </TouchableOpacity>
          </View>

          {blockedApps.length === 0 ? (
            <TouchableOpacity
              style={styles.emptyCard}
              onPress={() => rootNav.navigate('AppSelection', {mode: 'edit'})}>
              <Text style={styles.emptyEmoji}>📵</Text>
              <Text style={styles.emptyTitle}>No apps added yet</Text>
              <Text style={styles.emptyDesc}>Tap to choose apps you want to limit daily.</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.appList}>
              {blockedApps.map(app => (
                <View key={app.id} style={styles.appRow}>
                  <View style={styles.appDot} />
                  <Text style={styles.appName}>{app.app_display_name}</Text>
                  <TouchableOpacity onPress={() => removeApp(app.id)} style={styles.removeBtn}>
                    <Text style={styles.removeBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                style={styles.addMoreRow}
                onPress={() => rootNav.navigate('AppSelection', {mode: 'edit'})}>
                <Text style={styles.addMoreText}>+ Edit full list</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Daily goal section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daily step goal</Text>
            <TouchableOpacity onPress={() => setShowGoalPicker(!showGoalPicker)}>
              <Text style={styles.changeLink}>{showGoalPicker ? 'Done' : 'Change'}</Text>
            </TouchableOpacity>
          </View>

          {/* Current goal display */}
          <View style={styles.goalCurrent}>
            <Text style={styles.goalEmoji}>{currentGoal ? GOAL_META[currentGoal].emoji : '🎯'}</Text>
            <View>
              <Text style={styles.goalValue}>
                {currentGoal ? GOAL_META[currentGoal].label : '—'}
              </Text>
              <Text style={styles.goalSub}>your daily unlock threshold</Text>
            </View>
          </View>

          {/* Goal picker (inline) */}
          {showGoalPicker && (
            <View style={styles.goalPicker}>
              {GOAL_PRESETS.map(g => {
                const isActive = g === currentGoal;
                return (
                  <TouchableOpacity
                    key={g}
                    style={[styles.goalOption, isActive && styles.goalOptionActive]}
                    onPress={() => handleGoalSelect(g)}
                    activeOpacity={0.8}>
                    <Text style={styles.goalOptionEmoji}>{GOAL_META[g].emoji}</Text>
                    <Text style={[styles.goalOptionLabel, isActive && styles.goalOptionLabelActive]}>
                      {GOAL_META[g].label}
                    </Text>
                    {isActive && <Text style={styles.goalOptionCheck}>✓</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.bg},
  scroll: {paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: 40, gap: Spacing.lg},
  title: {fontSize: 28, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5},
  subtitle: {fontSize: 15, color: Colors.textSecondary, marginTop: -8},
  section: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: 16,
    ...Shadow.sm,
  },
  sectionHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14},
  sectionTitle: {fontSize: 15, fontWeight: '700', color: Colors.textPrimary},
  addBtn: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  addBtnText: {fontSize: 13, color: Colors.primary, fontWeight: '700'},
  changeLink: {fontSize: 14, color: Colors.primary, fontWeight: '600'},
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: Radius.lg,
  },
  emptyEmoji: {fontSize: 32},
  emptyTitle: {fontSize: 15, fontWeight: '700', color: Colors.textPrimary},
  emptyDesc: {fontSize: 13, color: Colors.textSecondary, textAlign: 'center'},
  appList: {gap: 2},
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  appDot: {width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary},
  appName: {flex: 1, fontSize: 15, color: Colors.textPrimary, fontWeight: '500'},
  removeBtn: {padding: 4},
  removeBtnText: {fontSize: 15, color: Colors.textMuted},
  addMoreRow: {paddingTop: 12, alignItems: 'center'},
  addMoreText: {fontSize: 14, color: Colors.primary, fontWeight: '600'},
  goalCurrent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    padding: 14,
    marginBottom: 4,
  },
  goalEmoji: {fontSize: 28},
  goalValue: {fontSize: 18, fontWeight: '800', color: Colors.primaryDark, letterSpacing: -0.5},
  goalSub: {fontSize: 12, color: Colors.primary, marginTop: 2},
  goalPicker: {gap: 8, marginTop: 12},
  goalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: Radius.md,
    gap: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  goalOptionActive: {borderColor: Colors.primary, backgroundColor: Colors.primaryLight},
  goalOptionEmoji: {fontSize: 20},
  goalOptionLabel: {flex: 1, fontSize: 15, fontWeight: '600', color: Colors.textPrimary},
  goalOptionLabelActive: {color: Colors.primaryDark},
  goalOptionCheck: {fontSize: 15, color: Colors.primary, fontWeight: '800'},
});
