import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Svg, {Circle, Path} from 'react-native-svg';
import {Colors, Typography} from '../theme';

interface Props {
  percentage: number; // 0–100
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  stepsToday?: number;
  goal?: number;
}

function FootprintIcon({color, size}: {color: string; size: number}) {
  // Simple footprint SVG — two ovals (heel + toe pad) with small toe dots
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {/* Heel/main foot pad */}
      <Path
        d="M16 28 C10 28 8 22 9 16 C10 10 13 7 16 7 C19 7 22 10 23 16 C24 22 22 28 16 28 Z"
        fill={color}
        opacity={0.9}
      />
      {/* Toe 1 - big */}
      <Path
        d="M12 5.5 C11 3.5 12.5 2 14 2.5 C15.5 3 15.5 5 14.5 6.5 C13.5 8 11.5 7 12 5.5 Z"
        fill={color}
      />
      {/* Toe 2 */}
      <Path
        d="M16 4 C15.5 2 17 1.2 18 2 C19 2.8 18.5 5 17.5 5.8 C16.5 6.5 16 5.5 16 4 Z"
        fill={color}
      />
      {/* Toe 3 */}
      <Path
        d="M19.5 5.5 C19.5 3.5 21 3 22 4 C23 5 22 7 21 7.5 C20 8 19.5 7 19.5 5.5 Z"
        fill={color}
      />
      {/* Toe 4 - small pinky */}
      <Path
        d="M22.5 8 C22.5 6.5 23.5 6 24.5 7 C25.5 8 24.5 9.5 23.5 9.5 C22.5 9.5 22.5 9 22.5 8 Z"
        fill={color}
      />
    </Svg>
  );
}

export function ProgressRing({
  percentage,
  size = 220,
  strokeWidth = 18,
  color,
  backgroundColor,
  stepsToday,
  goal,
}: Props) {
  const isComplete = percentage >= 100;
  const ringColor = color ?? (isComplete ? Colors.success : Colors.primary);
  const ringBg = backgroundColor ?? (isComplete ? Colors.successLight : Colors.primaryLight);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.min(percentage, 100);
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;
  const center = size / 2;

  // Checkmark path proportional to ring size
  const ck = {
    x1: size * 0.28,
    y1: size * 0.51,
    x2: size * 0.44,
    y2: size * 0.67,
    x3: size * 0.72,
    y3: size * 0.34,
  };

  const footprintSize = size * 0.22;

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        {/* Background track */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={ringBg}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress arc */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
        />
        {/* Checkmark when complete */}
        {isComplete && (
          <Path
            d={`M ${ck.x1},${ck.y1} L ${ck.x2},${ck.y2} L ${ck.x3},${ck.y3}`}
            stroke={ringColor}
            strokeWidth={size * 0.045}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        )}
      </Svg>

      {/* Center label when not complete */}
      {!isComplete && (
        <View style={[styles.label, {width: size, height: size}]}>
          <FootprintIcon color={ringColor} size={footprintSize} />
          <Text style={[styles.percentage, {color: ringColor}]}>{clampedPct}%</Text>
          <Text style={styles.subtitle}>of goal</Text>
        </View>
      )}

      {/* Steps display below ring */}
      {stepsToday !== undefined && goal !== undefined && (
        <View style={styles.stepsRow}>
          <FootprintIcon color={Colors.textMuted} size={18} />
          <Text style={styles.stepsNumber}>{stepsToday.toLocaleString()}</Text>
          <Text style={styles.stepsGoal}> / {goal.toLocaleString()} steps</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  percentage: {
    fontSize: 40,
    ...Typography.displayBold,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 6,
  },
  stepsNumber: {
    fontSize: 32,
    ...Typography.displayBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  stepsGoal: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
});
