import React from 'react';
import {View, Dimensions} from 'react-native';
import Svg, {Path, Circle, Text as SvgText, Line} from 'react-native-svg';
import {Colors} from '../theme';

interface DataPoint {
  day: string;
  steps: number;
}

interface Props {
  data: DataPoint[];
  todayIndex: number;
  height?: number;
  width?: number;
}

const SCREEN_WIDTH = Dimensions.get('window').width;
// 2 × page margin (24) + 2 × card padding (16) = 80
const DEFAULT_CHART_WIDTH = SCREEN_WIDTH - 80;

export function WeeklyChart({data, todayIndex, height = 130, width}: Props) {
  const W = width ?? DEFAULT_CHART_WIDTH;
  const H = height;
  const PAD = {top: 12, right: 8, bottom: 28, left: 8};
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;

  const maxSteps = Math.max(...data.map(d => d.steps), 1);
  const n = data.length;

  const getX = (i: number) => PAD.left + (i / (n - 1)) * chartW;
  const getY = (steps: number) =>
    PAD.top + (1 - Math.min(steps / maxSteps, 1)) * chartH;

  // Only draw line up to and including today
  const activeData = data.slice(0, todayIndex + 1);

  const linePath =
    activeData.length > 1
      ? activeData
          .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)},${getY(d.steps)}`)
          .join(' ')
      : '';

  const fillPath =
    activeData.length > 1
      ? `${linePath} L ${getX(todayIndex)},${PAD.top + chartH} L ${getX(0)},${PAD.top + chartH} Z`
      : '';

  const gridY = [0.25, 0.5, 0.75].map(f => PAD.top + f * chartH);

  return (
    <View>
      <Svg width={W} height={H}>
        {/* Subtle horizontal grid */}
        {gridY.map(y => (
          <Line
            key={y}
            x1={PAD.left}
            y1={y}
            x2={PAD.left + chartW}
            y2={y}
            stroke={Colors.border}
            strokeWidth={0.5}
            strokeDasharray="3,5"
          />
        ))}

        {/* Fill area */}
        {fillPath ? <Path d={fillPath} fill={Colors.chartFill} /> : null}

        {/* Line */}
        {linePath ? (
          <Path
            d={linePath}
            stroke={Colors.chartLine}
            strokeWidth={2}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {/* Dots for active days */}
        {data.map((d, i) => {
          if (i > todayIndex || d.steps === 0) {
            return null;
          }
          const isToday = i === todayIndex;
          return (
            <Circle
              key={i}
              cx={getX(i)}
              cy={getY(d.steps)}
              r={isToday ? 5 : 3}
              fill={isToday ? Colors.primary : Colors.surface}
              stroke={Colors.primary}
              strokeWidth={isToday ? 0 : 2}
            />
          );
        })}

        {/* Day labels */}
        {data.map((d, i) => (
          <SvgText
            key={i}
            x={getX(i)}
            y={H - 5}
            textAnchor="middle"
            fontSize={10}
            fontWeight={i === todayIndex ? '700' : '400'}
            fill={i === todayIndex ? Colors.primary : Colors.textMuted}>
            {d.day}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}
