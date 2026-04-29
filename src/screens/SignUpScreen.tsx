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
  ScrollView,
  StatusBar,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {signUp} from '../services/auth';
import {syncSessionToStore} from '../services/authSession';
import {useAppStore} from '../store/useAppStore';
import {FRONTEND_DEMO_MODE, MOCK_USER} from '../mock/data';
import {Colors, Radius, Shadow, Spacing} from '../theme';
import type {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SignUp'>;

export function SignUpScreen({navigation}: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const {setProfile} = useAppStore();

  async function handleSignUp() {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Weak password', 'Password must be at least 8 characters.');
      return;
    }

    if (FRONTEND_DEMO_MODE) {
      setProfile({...MOCK_USER, display_name: name.trim(), email: email.trim()});
      navigation.replace('GoalSetup');
      return;
    }

    setLoading(true);
    try {
      const data = await signUp(email.trim(), password, name.trim());
      if (!data.session) {
        Alert.alert(
          'Confirm your email',
          'We sent a verification link. After confirming, sign in to continue setup.',
        );
        navigation.navigate('SignIn');
        return;
      }
      await syncSessionToStore(data.session);
      navigation.replace('GoalSetup');
    } catch (err: any) {
      Alert.alert('Sign Up Failed', err.message ?? 'Unknown error');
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
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Start your walking habit today</Text>
          </View>

          <View style={styles.form}>
            <Field label="Your name" value={name} onChangeText={setName} placeholder="Anna Taylor" />
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="anna@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Min. 8 characters"
              secureTextEntry
            />
            <Field
              label="Confirm password"
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Re-enter password"
              secureTextEntry
            />
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleSignUp}
            disabled={loading}
            activeOpacity={0.85}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('SignIn')} style={styles.linkRow}>
            <Text style={styles.link}>Already have an account? </Text>
            <Text style={[styles.link, styles.linkBold]}>Sign in</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({
  label,
  ...inputProps
}: {label: string} & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={fieldStyles.wrap}>
      <Text style={fieldStyles.label}>{label}</Text>
      <TextInput
        style={fieldStyles.input}
        placeholderTextColor={Colors.textMuted}
        {...inputProps}
      />
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  wrap: {gap: 6},
  label: {fontSize: 13, fontWeight: '600', color: Colors.textSecondary},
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
});

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.bg},
  kav: {flex: 1},
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  back: {paddingVertical: 4},
  backText: {fontSize: 16, color: Colors.primary, fontWeight: '600'},
  header: {gap: 6},
  title: {fontSize: 30, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5},
  subtitle: {fontSize: 16, color: Colors.textSecondary},
  form: {gap: Spacing.md},
  btn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: Radius.xl,
    alignItems: 'center',
    marginTop: 4,
    ...Shadow.md,
  },
  btnDisabled: {opacity: 0.6},
  btnText: {color: '#fff', fontSize: 17, fontWeight: '700'},
  linkRow: {flexDirection: 'row', justifyContent: 'center', paddingTop: 4},
  link: {color: Colors.textSecondary, fontSize: 15, textAlign: 'center'},
  linkBold: {color: Colors.primary, fontWeight: '700'},
});
