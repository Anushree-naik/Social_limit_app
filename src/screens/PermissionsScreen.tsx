import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppStore} from '../store/useAppStore';
import {setOnboardingComplete} from '../services/onboardingStorage';
import {FRONTEND_DEMO_MODE} from '../mock/data';
import {Colors, Radius, Shadow, Spacing} from '../theme';
import type {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Permissions'>;

type PermStatus = 'idle' | 'granted' | 'denied';

export function PermissionsScreen({navigation}: Props) {
  const [healthStatus, setHealthStatus] = useState<PermStatus>('idle');
  const [screenTimeStatus, setScreenTimeStatus] = useState<PermStatus>('idle');
  const {setSetupComplete, session} = useAppStore();

  async function requestHealth() {
    if (FRONTEND_DEMO_MODE) {
      setHealthStatus('granted');
      return;
    }
    const {requestStepPermissions} = require('../services/steps');
    const granted = await requestStepPermissions();
    setHealthStatus(granted ? 'granted' : 'denied');
  }

  async function requestScreenTime() {
    if (FRONTEND_DEMO_MODE) {
      setScreenTimeStatus('granted');
      return;
    }
    const {requestEnforcementPermission} = require('../services/enforcement');
    const granted = await requestEnforcementPermission();
    setScreenTimeStatus(granted ? 'granted' : 'denied');
  }

  async function handleDone() {
    if (!FRONTEND_DEMO_MODE && session?.user?.id) {
      await setOnboardingComplete(session.user.id);
    }
    setSetupComplete(true);
  }

  const statusIcon = (s: PermStatus) =>
    s === 'granted' ? '✅' : s === 'denied' ? '❌' : '⭕';

  const bothGranted = healthStatus === 'granted' && screenTimeStatus === 'granted';

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* Progress */}
        <View style={styles.stepBadge}>
          <Text style={styles.stepText}>Step 3 of 3</Text>
        </View>

        <Text style={styles.title}>Grant permissions</Text>
        <Text style={styles.subtitle}>
          Two permissions are required for Social Limit to track your steps and limit apps.
        </Text>

        {/* Permission cards */}
        <View style={styles.cards}>
          <TouchableOpacity style={styles.permCard} onPress={requestHealth} activeOpacity={0.8}>
            <View style={styles.permIconWrap}>
              <Text style={styles.permEmoji}>🏃</Text>
            </View>
            <View style={styles.permText}>
              <Text style={styles.permTitle}>Health & Steps Access</Text>
              <Text style={styles.permDesc}>
                Reads your daily step count from Apple Health (HealthKit).
              </Text>
            </View>
            <Text style={styles.statusIcon}>{statusIcon(healthStatus)}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.permCard}
            onPress={requestScreenTime}
            activeOpacity={0.8}>
            <View style={styles.permIconWrap}>
              <Text style={styles.permEmoji}>🔒</Text>
            </View>
            <View style={styles.permText}>
              <Text style={styles.permTitle}>Screen Time Access</Text>
              <Text style={styles.permDesc}>
                Uses Family Controls to block selected apps until your goal is reached.
              </Text>
            </View>
            <Text style={styles.statusIcon}>{statusIcon(screenTimeStatus)}</Text>
          </TouchableOpacity>
        </View>

        {/* Info note */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            💡 Tap each card above to grant access. Both permissions stay on-device — no data
            leaves your phone.
          </Text>
        </View>

        {/* CTA */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.btn, bothGranted ? styles.btnReady : styles.btnSkip]}
            onPress={handleDone}
            activeOpacity={0.85}>
            <Text style={[styles.btnText, !bothGranted && styles.btnTextSkip]}>
              {bothGranted ? 'All set — Go to Dashboard →' : 'Skip for now'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.bg},
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    justifyContent: 'space-between',
  },
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    marginBottom: 14,
  },
  stepText: {fontSize: 12, fontWeight: '700', color: Colors.primary, textTransform: 'uppercase'},
  title: {fontSize: 28, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5},
  subtitle: {fontSize: 15, color: Colors.textSecondary, lineHeight: 22, marginTop: 8},
  cards: {gap: 14, flex: 1, marginTop: 28},
  permCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: 18,
    gap: 14,
    ...Shadow.sm,
  },
  permIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permEmoji: {fontSize: 24},
  permText: {flex: 1, gap: 3},
  permTitle: {fontSize: 15, fontWeight: '700', color: Colors.textPrimary},
  permDesc: {fontSize: 13, color: Colors.textSecondary, lineHeight: 18},
  statusIcon: {fontSize: 22},
  infoBox: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    padding: 14,
    marginTop: 16,
  },
  infoText: {fontSize: 13, color: Colors.primaryDark, lineHeight: 19},
  footer: {paddingBottom: 32, paddingTop: 16},
  btn: {paddingVertical: 16, borderRadius: Radius.xl, alignItems: 'center'},
  btnReady: {backgroundColor: Colors.primary, ...Shadow.md},
  btnSkip: {borderWidth: 1.5, borderColor: Colors.border, backgroundColor: 'transparent'},
  btnText: {color: '#fff', fontSize: 17, fontWeight: '700'},
  btnTextSkip: {color: Colors.textSecondary},
});
