import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G } from "react-native-svg";

import { useColors } from "@/hooks/useColors";

interface Slice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: Slice[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}

export function DonutChart({ data, size = 180, thickness = 32, centerLabel, centerValue }: DonutChartProps) {
  const colors = useColors();
  const radius = (size - thickness) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const gap = 0.02;

  const total = data.reduce((s, d) => s + d.value, 0);

  type Segment = { offset: number; length: number; color: string };
  const segments: Segment[] = [];
  let cumulative = 0;

  for (const slice of data) {
    if (slice.value <= 0) continue;
    const pct = slice.value / total;
    const gapFraction = data.length > 1 ? gap : 0;
    segments.push({
      offset: (cumulative + gapFraction / 2) * circumference,
      length: Math.max((pct - gapFraction) * circumference, 0),
      color: slice.color,
    });
    cumulative += pct;
  }

  if (total === 0) {
    return (
      <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
        <Svg width={size} height={size}>
          <Circle cx={cx} cy={cy} r={radius} fill="none" stroke={colors.border} strokeWidth={thickness} />
        </Svg>
        <View style={StyleSheet.absoluteFill}>
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <Text style={[styles.noData, { color: colors.mutedForeground }]}>No data</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${cx}, ${cy}`}>
          <Circle cx={cx} cy={cy} r={radius} fill="none" stroke={colors.border} strokeWidth={thickness} />
          {segments.map((seg, i) => (
            <Circle
              key={i}
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={thickness}
              strokeDasharray={`${seg.length} ${circumference - seg.length}`}
              strokeDashoffset={-seg.offset}
              strokeLinecap="butt"
            />
          ))}
        </G>
      </Svg>
      {centerValue ? (
        <View style={StyleSheet.absoluteFill}>
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <Text style={[styles.centerVal, { color: colors.foreground }]}>{centerValue}</Text>
            {centerLabel ? (
              <Text style={[styles.centerLbl, { color: colors.mutedForeground }]}>{centerLabel}</Text>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  noData: { fontSize: 12, fontFamily: "Inter_400Regular" },
  centerVal: { fontSize: 17, fontFamily: "Inter_700Bold", textAlign: "center" },
  centerLbl: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 3, textAlign: "center" },
});
