import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Svg, {Circle, Path} from 'react-native-svg';
import {Colors, Radius, Shadow, Spacing} from '../theme';
import {FRONTEND_DEMO_MODE, MOCK_USER, MOCK_PROGRESS, MOCK_BLOCKED_APPS} from '../mock/data';
import {useAppStore} from '../store/useAppStore';
import type {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

const FEATURES = [
  {icon: '🎯', text: 'Set a daily step goal'},
  {icon: '📵', text: 'Block distracting apps until you reach it'},
  {icon: '📊', text: 'Track your progress in real time'},
  {icon: '🎉', text: 'Get notified when you unlock your apps'},
];

export function WelcomeScreen({navigation}: Props) {
  const {setProfile, setBlockedApps, setProgress, setSetupComplete} = useAppStore();

  function enterDemo() {
    setProfile(MOCK_USER);
    setBlockedApps(MOCK_BLOCKED_APPS);
    setProgress(MOCK_PROGRESS);
    setSetupComplete(true);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.logoWrap}>
            <Svg width={72} height={72} viewBox="0 0 72 72">
              <Circle cx={36} cy={36} r={36} fill={Colors.primaryLight} />
              {/* Infinity / hourglass-ish icon */}
              <Path
                d="M24 22 C24 22 18 28 18 36 C18 44 24 50 24 50 L30 44 L24 36 L30 28 Z"
                fill={Colors.primary}
              />
              <Path
                d="M48 22 C48 22 54 28 54 36 C54 44 48 50 48 50 L42 44 L48 36 L42 28 Z"
                fill={Colors.primary}
              />
              <Path
                d="M30 28 L42 28 L48 36 L42 44 L30 44 L24 36 Z"
                fill={Colors.primaryDark}
                opacity={0.3}
              />
            </Svg>
          </View>
          <Text style={styles.appName}>Social Limit</Text>
          <Text style={styles.tagline}>Walk first.{'\n'}Unlock your apps as a reward.</Text>
        </View>

        {/* Feature list */}
        <View style={styles.featureCard}>
          {FEATURES.map(f => (
            <View key={f.text} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('SignUp')}
            activeOpacity={0.85}>
            <Text style={styles.primaryBtnText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => navigation.navigate('SignIn')}
            activeOpacity={0.7}>
            <Text style={styles.secondaryBtnText}>I already have an account</Text>
          </TouchableOpacity>

          {FRONTEND_DEMO_MODE && (
            <TouchableOpacity onPress={enterDemo} activeOpacity={0.7}>
              <Text style={styles.demoText}>Quick demo →</Text>
            </TouchableOpacity>
          )}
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
    paddingVertical: Spacing.md,
    justifyContent: 'space-between',
  },
  hero: {alignItems: 'center', marginTop: Spacing.xl},
  logoWrap: {marginBottom: 16},
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  tagline: {
    fontSize: 18,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '400',
  },
  featureCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: 14,
    ...Shadow.sm,
  },
  featureRow: {flexDirection: 'row', alignItems: 'center', gap: 12},
  featureIcon: {fontSize: 22, width: 28},
  featureText: {fontSize: 15, color: Colors.textPrimary, fontWeight: '500', flex: 1},
  actions: {gap: Spacing.sm, paddingBottom: Spacing.md},
  primaryBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: Radius.xl,
    alignItems: 'center',
    ...Shadow.md,
  },
  primaryBtnText: {color: '#fff', fontSize: 17, fontWeight: '700'},
  secondaryBtn: {paddingVertical: 12, alignItems: 'center'},
  secondaryBtnText: {color: Colors.primary, fontSize: 15, fontWeight: '600'},
  demoText: {
    color: Colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 4,
    textDecorationLine: 'underline',
  },
});
