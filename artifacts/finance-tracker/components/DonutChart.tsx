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

export function DonutChart({
  data,
  size = 160,
  thickness = 28,
  centerLabel,
  centerValue,
}: DonutChartProps) {
  const colors = useColors();
  const radius = (size - thickness) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;

  const total = data.reduce((s, d) => s + d.value, 0);

  const segments: { offset: number; length: number; color: string }[] = [];
  let cumulative = 0;
  for (const slice of data) {
    if (slice.value <= 0) continue;
    const pct = slice.value / total;
    segments.push({
      offset: cumulative * circumference,
      length: pct * circumference,
      color: slice.color,
    });
    cumulative += pct;
  }

  if (total === 0) {
    return (
      <View style={[styles.empty, { width: size, height: size }]}>
        <View
          style={[
            styles.emptyRing,
            {
              width: size - 16,
              height: size - 16,
              borderRadius: (size - 16) / 2,
              borderWidth: thickness,
              borderColor: colors.border,
            },
          ]}
        />
        <View style={styles.centerAbsolute}>
          <Text style={[styles.noData, { color: colors.mutedForeground }]}>No data</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${cx}, ${cy}`}>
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
              strokeLinecap="round"
            />
          ))}
        </G>
      </Svg>
      {centerValue ? (
        <View style={StyleSheet.absoluteFill}>
          <View style={styles.center}>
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
  empty: {
    alignItems: "center",
    justifyContent: "center",
  },
  emptyRing: {},
  centerAbsolute: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  noData: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  centerVal: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  centerLbl: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});
