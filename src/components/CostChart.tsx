import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors as c } from '../theme/theme';
export function CostChart({
  parts,
}: {
  parts: { label: string; value: number }[];
}) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const circumference = 2 * Math.PI * 70;
  let offset = 0;
  return (
    <View
      accessibilityLabel="Budget category breakdown"
      style={{ alignItems: 'center', marginVertical: 20 }}
    >
      <Svg width={190} height={190} viewBox="0 0 190 190">
        <Circle
          cx={95}
          cy={95}
          r={70}
          stroke={c.line}
          strokeWidth={22}
          fill="none"
        />
        {parts.map((part, index) => {
          const length = total ? (part.value / total) * circumference : 0;
          const start = offset;
          offset += length;
          return length > 0 ? (
            <Circle
              key={part.label}
              cx={95}
              cy={95}
              r={70}
              fill="none"
              stroke={[c.blue, c.coral, c.gold, '#BF623E', c.teal][index]}
              strokeWidth={22}
              strokeDasharray={[length, circumference - length]}
              strokeDashoffset={-start}
              rotation={-90}
              origin="95,95"
            />
          ) : null;
        })}
      </Svg>
    </View>
  );
}
