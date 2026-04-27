import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Colors, Spacing, Radius, Shadow} from '../theme';

const DURATIONS = [
  {label: '5 min', seconds: 5 * 60},
  {label: '15 min', seconds: 15 * 60},
  {label: '30 min', seconds: 30 * 60},
  {label: '1 hr', seconds: 60 * 60},
];

export function SnoozeScreen() {
  const [selected, setSelected] = useState<number | null>(null);
  const [active, setActive] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (active && remaining > 0) {
      timer.current = setInterval(() => {
        setRemaining(r => {
          if (r <= 1) {
            clearInterval(timer.current!);
            setActive(false);
            return 0;
          }
          return r - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer.current) {
        clearInterval(timer.current);
      }
    };
  }, [active]);

  function startSnooze() {
    if (!selected) {return;}
    setRemaining(selected);
    setActive(true);
  }

  function cancelSnooze() {
    if (timer.current) {clearInterval(timer.current);}
    setActive(false);
    setRemaining(0);
    setSelected(null);
  }

  const mm = Math.floor(remaining / 60)
    .toString()
    .padStart(2, '0');
  const ss = (remaining % 60).toString().padStart(2, '0');

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Snooze Limits</Text>
          <Text style={styles.subtitle}>Temporarily pause your app blocking.</Text>
        </View>

        {/* Clock / countdown */}
        <View style={styles.clockWrap}>
          <View style={[styles.clockCircle, active && styles.clockCircleActive]}>
            {active ? (
              <>
                <Text style={styles.countdown}>{mm}:{ss}</Text>
                <Text style={styles.countdownLabel}>remaining</Text>
              </>
            ) : (
              <>
                <Text style={styles.clockEmoji}>⏰</Text>
                <Text style={styles.clockHint}>Select a duration</Text>
              </>
            )}
          </View>
        </View>

        {/* Duration options */}
        {!active && (
          <>
            <Text style={styles.pickLabel}>How long?</Text>
            <View style={styles.durGrid}>
              {DURATIONS.map(d => {
                const isActive = selected === d.seconds;
                return (
                  <TouchableOpacity
                    key={d.label}
                    style={[styles.durCard, isActive && styles.durCardActive]}
                    onPress={() => setSelected(d.seconds)}
                    activeOpacity={0.8}>
                    <Text style={[styles.durLabel, isActive && styles.durLabelActive]}>
                      {d.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {/* Info */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            {active
              ? '⏳ Your apps are temporarily accessible. Limits resume automatically when the timer ends.'
              : '💡 Snooze pauses app blocking for the selected time. Your streak is not affected.'}
          </Text>
        </View>

        {/* CTA */}
        <View style={styles.footer}>
          {active ? (
            <TouchableOpacity style={styles.cancelBtn} onPress={cancelSnooze} activeOpacity={0.85}>
              <Text style={styles.cancelBtnText}>Cancel Snooze</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.snoozeBtn, !selected && styles.snoozeBtnDisabled]}
              onPress={startSnooze}
              disabled={!selected}
              activeOpacity={0.85}>
              <Text style={styles.snoozeBtnText}>Start Snooze</Text>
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
    paddingTop: Spacing.lg,
    justifyContent: 'space-between',
  },
  header: {gap: 6},
  title: {fontSize: 28, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5},
  subtitle: {fontSize: 15, color: Colors.textSecondary},
  clockWrap: {alignItems: 'center', marginVertical: 8},
  clockCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.primaryLight,
    gap: 4,
    ...Shadow.sm,
  },
  clockCircleActive: {
    backgroundColor: Colors.lockedLight,
    borderColor: Colors.locked,
  },
  clockEmoji: {fontSize: 44},
  clockHint: {fontSize: 13, color: Colors.textMuted, fontWeight: '500'},
  countdown: {fontSize: 44, fontWeight: '800', color: Colors.locked, letterSpacing: -1},
  countdownLabel: {fontSize: 13, color: Colors.locked, fontWeight: '600'},
  pickLabel: {fontSize: 15, fontWeight: '700', color: Colors.textPrimary},
  durGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm},
  durCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    ...Shadow.sm,
  },
  durCardActive: {borderColor: Colors.primary, backgroundColor: Colors.primaryLight},
  durLabel: {fontSize: 17, fontWeight: '700', color: Colors.textPrimary},
  durLabelActive: {color: Colors.primaryDark},
  infoBox: {
    backgroundColor: Colors.borderLight,
    borderRadius: Radius.lg,
    padding: 14,
  },
  infoText: {fontSize: 13, color: Colors.textSecondary, lineHeight: 19},
  footer: {paddingBottom: 24},
  snoozeBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: Radius.xl,
    alignItems: 'center',
    ...Shadow.md,
  },
  snoozeBtnDisabled: {backgroundColor: Colors.primaryLight},
  snoozeBtnText: {color: '#fff', fontSize: 17, fontWeight: '700'},
  cancelBtn: {
    borderWidth: 2,
    borderColor: Colors.locked,
    paddingVertical: 16,
    borderRadius: Radius.xl,
    alignItems: 'center',
  },
  cancelBtnText: {color: Colors.locked, fontSize: 17, fontWeight: '700'},
});
