import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StatusBar,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {signIn} from '../services/auth';
import {syncSessionToStore} from '../services/authSession';
import {useAppStore} from '../store/useAppStore';
import {FRONTEND_DEMO_MODE, MOCK_USER, MOCK_PROGRESS, MOCK_BLOCKED_APPS} from '../mock/data';
import {Colors, Radius, Shadow, Spacing} from '../theme';
import type {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SignIn'>;

export function SignInScreen({navigation}: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const {setProfile, setProgress, setBlockedApps, setSetupComplete} = useAppStore();

  async function handleSignIn() {
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }

    if (FRONTEND_DEMO_MODE) {
      setProfile({...MOCK_USER, email: email.trim()});
      setBlockedApps(MOCK_BLOCKED_APPS);
      setProgress(MOCK_PROGRESS);
      setSetupComplete(true);
      return;
    }

    setLoading(true);
    try {
      const data = await signIn(email.trim(), password);
      if (!data.session) {
        Alert.alert(
          'Confirm your email',
          'Check your inbox to verify your account, then sign in again.',
        );
        return;
      }
      await syncSessionToStore(data.session);
      if (!useAppStore.getState().setupComplete) {
        navigation.replace('GoalSetup');
      }
    } catch (err: any) {
      Alert.alert('Sign In Failed', err.message ?? 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.kav}>
        <View style={styles.container}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to continue your streak</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="anna@example.com"
                placeholderTextColor={Colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Your password"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleSignIn}
            disabled={loading}
            activeOpacity={0.85}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('SignUp')} style={styles.linkRow}>
            <Text style={styles.link}>Don't have an account? </Text>
            <Text style={[styles.link, styles.linkBold]}>Sign up</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.bg},
  kav: {flex: 1},
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.lg,
  },
  back: {paddingVertical: 4},
  backText: {fontSize: 16, color: Colors.primary, fontWeight: '600'},
  header: {gap: 6},
  title: {fontSize: 30, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5},
  subtitle: {fontSize: 16, color: Colors.textSecondary},
  form: {gap: Spacing.md},
  field: {gap: 6},
  fieldLabel: {fontSize: 13, fontWeight: '600', color: Colors.textSecondary},
  input: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    color: Colors.textPrimary,
  },
  btn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: Radius.xl,
    alignItems: 'center',
    ...Shadow.md,
  },
  btnDisabled: {opacity: 0.6},
  btnText: {color: '#fff', fontSize: 17, fontWeight: '700'},
  linkRow: {flexDirection: 'row', justifyContent: 'center'},
  link: {color: Colors.textSecondary, fontSize: 15},
  linkBold: {color: Colors.primary, fontWeight: '700'},
});
