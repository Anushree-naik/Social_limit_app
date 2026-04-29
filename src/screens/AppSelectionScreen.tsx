import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  ActivityIndicator,
  TextInput,
  StatusBar,
  Alert,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppStore} from '../store/useAppStore';
import {FRONTEND_DEMO_MODE} from '../mock/data';
import {getBlockedApps, replaceBlockedApps} from '../services/blockedApps';
import {Colors, Radius, Shadow, Spacing} from '../theme';
import type {RootStackParamList, BlockedApp} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'AppSelection'>;

/**
 * Curated popular apps list used in the frontend-only phase.
 * On iOS production: replace handleContinue with FamilyControlsModule.presentPicker().
 */
const POPULAR_APPS = [
  {id: 'instagram', name: 'Instagram', emoji: '📸', identifier: 'com.burbn.instagram'},
  {id: 'tiktok', name: 'TikTok', emoji: '🎵', identifier: 'com.zhiliaoapp.musically'},
  {id: 'youtube', name: 'YouTube', emoji: '▶️', identifier: 'com.google.ios.youtube'},
  {id: 'twitter', name: 'X (Twitter)', emoji: '🐦', identifier: 'com.atebits.Tweetie2'},
  {id: 'facebook', name: 'Facebook', emoji: '👤', identifier: 'com.facebook.Facebook'},
  {id: 'snapchat', name: 'Snapchat', emoji: '👻', identifier: 'com.toyopagroup.picaboo'},
  {id: 'reddit', name: 'Reddit', emoji: '🤖', identifier: 'com.reddit.Reddit'},
  {id: 'netflix', name: 'Netflix', emoji: '🎬', identifier: 'com.netflix.Netflix'},
  {id: 'spotify', name: 'Spotify', emoji: '🎧', identifier: 'com.spotify.client'},
  {id: 'discord', name: 'Discord', emoji: '💬', identifier: 'com.hammerandchisel.discord'},
  {id: 'twitch', name: 'Twitch', emoji: '🎮', identifier: 'tv.twitch'},
  {id: 'linkedin', name: 'LinkedIn', emoji: '💼', identifier: 'com.linkedin.LinkedIn'},
  {id: 'pinterest', name: 'Pinterest', emoji: '📌', identifier: 'pinterest'},
  {id: 'whatsapp', name: 'WhatsApp', emoji: '💚', identifier: 'net.whatsapp.WhatsApp'},
  {id: 'telegram', name: 'Telegram', emoji: '✈️', identifier: 'ph.telegra.Telegraph'},
];

const MAX = 50;

export function AppSelectionScreen({navigation, route}: Props) {
  const mode = route.params?.mode ?? 'setup';
  const isEdit = mode === 'edit';

  const {blockedApps, setBlockedApps, profile, session, deviceId} = useAppStore();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit && blockedApps.length > 0) {
      const existingIds = new Set(
        POPULAR_APPS.filter(a => blockedApps.some(b => b.app_identifier === a.identifier)).map(
          a => a.id,
        ),
      );
      setSelected(existingIds);
    }
  }, [isEdit, blockedApps]);

  const filtered = POPULAR_APPS.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()),
  );

  function toggleApp(appId: string) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(appId)) {
        next.delete(appId);
      } else {
        if (next.size >= MAX) {
          return prev;
        }
        next.add(appId);
      }
      return next;
    });
  }

  async function handleContinue() {
    if (FRONTEND_DEMO_MODE) {
      const apps: BlockedApp[] = POPULAR_APPS.filter(a => selected.has(a.id)).map((a, i) => ({
        id: String(Date.now() + i),
        device_id: 'mock-device',
        user_id: profile?.id ?? 'mock-user',
        platform: 'ios' as const,
        app_identifier: a.identifier,
        app_display_name: a.name,
        app_icon_url: null,
        created_at: new Date().toISOString(),
      }));
      setBlockedApps(apps);
      if (isEdit) {
        navigation.goBack();
      } else {
        navigation.replace('Permissions');
      }
      return;
    }

    const userId = session?.user?.id ?? profile?.id;
    if (!userId || !deviceId) {
      Alert.alert('Not ready', 'Sign in again, then retry.');
      return;
    }

    setLoading(true);
    try {
      const rows = POPULAR_APPS.filter(a => selected.has(a.id)).map(a => ({
        appIdentifier: a.identifier,
        appDisplayName: a.name,
      }));
      await replaceBlockedApps(userId, deviceId, rows);
      const apps = await getBlockedApps(userId, deviceId);
      setBlockedApps(apps);
      if (isEdit) {
        navigation.goBack();
      } else {
        navigation.replace('Permissions');
      }
    } catch (e: any) {
      Alert.alert('Could not save apps', e?.message ?? 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          {isEdit ? (
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.backText}>✕ Close</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.stepBadge}>
              <Text style={styles.stepText}>Step 2 of 3</Text>
            </View>
          )}
        </View>

        <Text style={styles.title}>{isEdit ? 'Edit limited apps' : 'Choose apps to limit'}</Text>
        <Text style={styles.subtitle}>
          These apps will be blocked until you reach your daily step goal.{' '}
          <Text style={styles.count}>{selected.size}/{MAX}</Text> selected
        </Text>

        <TextInput
          style={styles.search}
          placeholder="Search apps..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />

        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({item}) => {
            const isSel = selected.has(item.id);
            return (
              <TouchableOpacity
                style={[styles.appCard, isSel && styles.appCardSelected]}
                onPress={() => toggleApp(item.id)}
                activeOpacity={0.8}>
                <Text style={styles.appEmoji}>{item.emoji}</Text>
                <Text style={[styles.appName, isSel && styles.appNameSelected]}>
                  {item.name}
                </Text>
                <View style={[styles.checkbox, isSel && styles.checkboxSelected]}>
                  {isSel && <Text style={styles.checkTick}>✓</Text>}
                </View>
              </TouchableOpacity>
            );
          }}
        />

        <View style={styles.footer}>
          {!isEdit && (
            <TouchableOpacity
              style={styles.skipBtn}
              onPress={() => navigation.replace('Permissions')}>
              <Text style={styles.skipText}>Skip for now</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.btn, (loading || selected.size === 0) && styles.btnDisabled, !isEdit && styles.btnFlex]}
            onPress={handleContinue}
            disabled={loading || selected.size === 0}
            activeOpacity={0.85}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>
                {isEdit ? `Update (${selected.size})` : 'Continue →'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: Colors.bg},
  container: {flex: 1, paddingHorizontal: Spacing.lg, paddingTop: Spacing.md},
  headerRow: {marginBottom: 4},
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  stepText: {fontSize: 12, fontWeight: '700', color: Colors.primary, textTransform: 'uppercase'},
  backText: {fontSize: 16, color: Colors.textSecondary, fontWeight: '600'},
  title: {fontSize: 26, fontWeight: '800', color: Colors.textPrimary, marginTop: 6, letterSpacing: -0.5},
  subtitle: {fontSize: 14, color: Colors.textSecondary, marginTop: 4, marginBottom: 12},
  count: {color: Colors.primary, fontWeight: '700'},
  search: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    borderWidth: 1.5,
    borderColor: Colors.border,
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  list: {paddingBottom: 16, gap: 8},
  appCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 12,
    ...Shadow.sm,
  },
  appCardSelected: {borderColor: Colors.primary, backgroundColor: Colors.primaryLight},
  appEmoji: {fontSize: 24},
  appName: {flex: 1, fontSize: 15, fontWeight: '600', color: Colors.textPrimary},
  appNameSelected: {color: Colors.primaryDark},
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {backgroundColor: Colors.primary, borderColor: Colors.primary},
  checkTick: {color: '#fff', fontSize: 13, fontWeight: '800'},
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 14,
    paddingBottom: 20,
  },
  skipBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: Radius.lg,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  skipText: {color: Colors.textSecondary, fontSize: 15, fontWeight: '600'},
  btn: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: Radius.lg,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  btnFlex: {flex: 2},
  btnDisabled: {backgroundColor: Colors.primaryLight},
  btnText: {color: '#fff', fontSize: 16, fontWeight: '700'},
});
