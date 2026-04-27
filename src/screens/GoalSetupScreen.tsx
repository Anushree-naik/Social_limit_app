import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {updateStepGoal, upsertProfile} from '../services/auth';
import {useAppStore} from '../store/useAppStore';
import {FRONTEND_DEMO_MODE, MOCK_USER} from '../mock/data';
import {GOAL_PRESETS, type GoalPreset, type RootStackParamList} from '../types';
import {Colors, Radius, Shadow, Spacing} from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'GoalSetup'>;

const PRESET_META: Record<
  GoalPreset,
  {label: string; desc: string; emoji: string; time: string}
> = {
  200: {label: '200 steps', desc: 'Just getting started', emoji: '🐢', time: '~2 min'},
  700: {label: '700 steps', desc: 'Quick daily walk', emoji: '👣', time: '~7 min'},
  2000: {label: '2,000 steps', desc: 'Short daily walk', emoji: '🚶', time: '~15 min'},
  5000: {label: '5,000 steps', desc: 'Active lifestyle', emoji: '🏃', time: '~40 min'},
  7000: {label: '7,000 steps', desc: 'Fitness focused', emoji: '⚡️', time: '~55 min'},
  10000: {label: '10,000 steps', desc: 'Full health goal', emoji: '🏆', time: '~80 min'},
};

export function GoalSetupScreen({navigation}: Props) {
  const [selected, setSelected] = useState<GoalPreset | null>(700);
  const {session, profile, setProfile} = useAppStore();

  async function handleContinue() {
    if (!selected) {
      return;
    }

    if (FRONTEND_DEMO_MODE) {
      const base = profile ?? MOCK_USER;
      setProfile({...base, daily_step_goal: selected});
      navigation.replace('AppSelection');
      return;
    }

    if (!session?.user) {
      return;
    }
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const updated = await upsertProfile(session.user.id, {
        email: session.user.email ?? '',
        display_name: session.user.user_metadata?.display_name ?? null,
        daily_step_goal: selected,
        timezone,
      });
      setProfile(updated);
      navigation.replace('AppSelection');
    } catch (err: any) {
      // Surface to user only in production mode
      console.warn('GoalSetup:', err.message);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.stepBadge}>
          <Text style={styles.stepText}>Step 1 of 3</Text>
        </View>

        <Text style={styles.title}>Set your daily{'\n'}step goal</Text>
        <Text style={styles.subtitle}>
          Apps you select will be blocked until you reach this goal each day.
        </Text>

        <View style={styles.list}>
          {GOAL_PRESETS.map(preset => {
            const {label, desc, emoji, time} = PRESET_META[preset];
            const isSelected = selected === preset;
            return (
              <TouchableOpacity
                key={preset}
                style={[styles.card, isSelected && styles.cardSelected]}
                onPress={() => setSelected(preset)}
                activeOpacity={0.8}>
                <Text style={styles.cardEmoji}>{emoji}</Text>
                <View style={styles.cardText}>
                  <Text style={[styles.cardLabel, isSelected && styles.cardLabelSelected]}>
                    {label}
                  </Text>
                  <Text style={styles.cardDesc}>{desc}</Text>
                </View>
                <Text style={styles.cardTime}>{time}</Text>
                {isSelected && (
                  <View style={styles.checkDot}>
                    <Text style={styles.checkMark}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.btn, !selected && styles.btnDisabled]}
          onPress={handleContinue}
          disabled={!selected}
          activeOpacity={0.85}>
          <Text style={styles.btnText}>Continue →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.bg},
  scroll: {paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: 40, gap: 16},
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  stepText: {fontSize: 12, fontWeight: '700', color: Colors.primary, textTransform: 'uppercase'},
  title: {fontSize: 28, fontWeight: '800', color: Colors.textPrimary, lineHeight: 36, letterSpacing: -0.5},
  subtitle: {fontSize: 15, color: Colors.textSecondary, lineHeight: 22},
  list: {gap: 10},
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 12,
    ...Shadow.sm,
  },
  cardSelected: {borderColor: Colors.primary, backgroundColor: Colors.primaryLight},
  cardEmoji: {fontSize: 26, width: 32},
  cardText: {flex: 1, gap: 2},
  cardLabel: {fontSize: 16, fontWeight: '700', color: Colors.textPrimary},
  cardLabelSelected: {color: Colors.primaryDark},
  cardDesc: {fontSize: 13, color: Colors.textSecondary},
  cardTime: {fontSize: 12, color: Colors.textMuted, fontWeight: '500'},
  checkDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {fontSize: 13, color: '#fff', fontWeight: '800'},
  btn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: Radius.xl,
    alignItems: 'center',
    marginTop: 4,
    ...Shadow.md,
  },
  btnDisabled: {backgroundColor: Colors.primaryLight},
  btnText: {color: '#fff', fontSize: 17, fontWeight: '700'},
});
