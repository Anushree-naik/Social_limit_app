import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  StatusBar,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppStore} from '../store/useAppStore';
import {signOut, updateStepGoal} from '../services/auth';
import {GOAL_PRESETS, type GoalPreset} from '../types';
import {FRONTEND_DEMO_MODE} from '../mock/data';
import {Colors, Spacing, Radius, Shadow} from '../theme';

const GOAL_META: Record<GoalPreset, {label: string; emoji: string}> = {
  200: {label: '200 steps', emoji: '🐢'},
  700: {label: '700 steps', emoji: '👣'},
  2000: {label: '2,000 steps', emoji: '🚶'},
  5000: {label: '5,000 steps', emoji: '🏃'},
  7000: {label: '7,000 steps', emoji: '⚡️'},
  10000: {label: '10,000 steps', emoji: '🏆'},
};

const VERSION = '0.1.0 (frontend preview)';

export function SettingsScreen() {
  const {profile, session, setProfile, reset, setSetupComplete} = useAppStore();
  const [showGoalPicker, setShowGoalPicker] = useState(false);

  const displayName = profile?.display_name ?? 'Walker';
  const email = profile?.email ?? '—';
  const initials = displayName
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  async function handleGoalSelect(goal: GoalPreset) {
    if (!profile) {return;}
    if (FRONTEND_DEMO_MODE) {
      setProfile({...profile, daily_step_goal: goal});
      setShowGoalPicker(false);
      return;
    }
    if (session?.user?.id) {
      try {
        await updateStepGoal(session.user.id, goal);
      } catch (e) {
        console.warn('[SocialLimit] updateStepGoal', e);
      }
    }
    setProfile({...profile, daily_step_goal: goal});
    setShowGoalPicker(false);
  }

  function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          if (!FRONTEND_DEMO_MODE) {
            try {
              await signOut();
            } catch (e) {
              console.warn('[SocialLimit] signOut', e);
            }
          }
          reset();
          setSetupComplete(false);
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{displayName}</Text>
            <Text style={styles.profileEmail}>{email}</Text>
          </View>
        </View>

        {/* Goal section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daily step goal</Text>
            <TouchableOpacity onPress={() => setShowGoalPicker(!showGoalPicker)}>
              <Text style={styles.sectionAction}>{showGoalPicker ? 'Done' : 'Change'}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.goalDisplay}>
            <Text style={styles.goalEmoji}>
              {profile?.daily_step_goal ? GOAL_META[profile.daily_step_goal].emoji : '🎯'}
            </Text>
            <Text style={styles.goalLabel}>
              {profile?.daily_step_goal
                ? GOAL_META[profile.daily_step_goal].label
                : '—'}
            </Text>
          </View>
          {showGoalPicker && (
            <View style={styles.goalPicker}>
              {GOAL_PRESETS.map(g => {
                const isActive = g === profile?.daily_step_goal;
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
                    {isActive && <Text style={styles.goalCheck}>✓</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* Permissions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Permissions</Text>
          <PermRow
            icon="🏃"
            label="Health & Steps"
            desc="Reads step count from Apple Health"
            status="Granted"
            statusColor={Colors.success}
          />
          <PermRow
            icon="🔒"
            label="Screen Time"
            desc="Blocks selected apps via Family Controls"
            status="Granted"
            statusColor={Colors.success}
          />
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Version</Text>
            <Text style={styles.aboutValue}>{VERSION}</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Platform</Text>
            <Text style={styles.aboutValue}>iOS (frontend preview)</Text>
          </View>
        </View>

        {/* Sign out */}
        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut} activeOpacity={0.85}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function PermRow({
  icon,
  label,
  desc,
  status,
  statusColor,
}: {
  icon: string;
  label: string;
  desc: string;
  status: string;
  statusColor: string;
}) {
  return (
    <View style={permStyles.row}>
      <Text style={permStyles.icon}>{icon}</Text>
      <View style={permStyles.text}>
        <Text style={permStyles.label}>{label}</Text>
        <Text style={permStyles.desc}>{desc}</Text>
      </View>
      <Text style={[permStyles.status, {color: statusColor}]}>{status}</Text>
    </View>
  );
}

const permStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  icon: {fontSize: 20, width: 26},
  text: {flex: 1},
  label: {fontSize: 14, fontWeight: '600', color: Colors.textPrimary},
  desc: {fontSize: 12, color: Colors.textMuted, marginTop: 1},
  status: {fontSize: 13, fontWeight: '600'},
});

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.bg},
  scroll: {paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: 40, gap: Spacing.lg},
  title: {fontSize: 28, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5},
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: 16,
    gap: 14,
    ...Shadow.sm,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {fontSize: 20, fontWeight: '800', color: Colors.primary},
  profileInfo: {flex: 1, gap: 2},
  profileName: {fontSize: 17, fontWeight: '700', color: Colors.textPrimary},
  profileEmail: {fontSize: 13, color: Colors.textSecondary},
  section: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: 16,
    gap: 2,
    ...Shadow.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {fontSize: 15, fontWeight: '700', color: Colors.textPrimary},
  sectionAction: {fontSize: 14, color: Colors.primary, fontWeight: '600'},
  goalDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    padding: 12,
    marginBottom: 4,
  },
  goalEmoji: {fontSize: 24},
  goalLabel: {fontSize: 17, fontWeight: '700', color: Colors.primaryDark},
  goalPicker: {gap: 8, marginTop: 8},
  goalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    borderRadius: Radius.md,
    gap: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  goalOptionActive: {borderColor: Colors.primary, backgroundColor: Colors.primaryLight},
  goalOptionEmoji: {fontSize: 18},
  goalOptionLabel: {flex: 1, fontSize: 14, fontWeight: '600', color: Colors.textPrimary},
  goalOptionLabelActive: {color: Colors.primaryDark},
  goalCheck: {fontSize: 14, color: Colors.primary, fontWeight: '800'},
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  aboutLabel: {fontSize: 14, color: Colors.textSecondary},
  aboutValue: {fontSize: 14, color: Colors.textPrimary, fontWeight: '500'},
  signOutBtn: {
    backgroundColor: '#FEF2F2',
    paddingVertical: 16,
    borderRadius: Radius.xl,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FECACA',
  },
  signOutText: {color: '#EF4444', fontSize: 17, fontWeight: '700'},
});
