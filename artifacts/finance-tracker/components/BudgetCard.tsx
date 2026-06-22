import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { ALL_DEFAULT_CATEGORIES } from "@/constants/categories";
import { Budget, useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

interface BudgetCardProps {
  budget: Budget;
}

function CircularProgress({ pct, color, size = 52 }: { pct: number; color: string; size?: number }) {
  const stroke = 5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const fill = Math.min(pct, 1) * circ;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F0ECFE" strokeWidth={stroke} />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${fill} ${circ - fill}`}
          strokeDashoffset={circ * 0.25}
          strokeLinecap="round"
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }]}>
        <Text style={{ fontSize: 11, fontFamily: "Inter_700Bold", color }}>{Math.round(pct * 100)}%</Text>
      </View>
    </View>
  );
}

export function BudgetCard({ budget }: BudgetCardProps) {
  const colors = useColors();
  const { formatAmount, getBudgetSpent, categories, deleteBudget } = useFinance();

  const cat = [...categories, ...ALL_DEFAULT_CATEGORIES].find((c) => c.name === budget.categoryName);
  const iconName = cat?.icon ?? "circle";
  const iconColor = cat?.color ?? "#7C3AED";

  const spent = getBudgetSpent(budget);
  const pct = Math.min(spent / budget.amount, 1);
  const remaining = budget.amount - spent;
  const barColor = pct >= 1 ? colors.expense : pct >= 0.75 ? "#F59E0B" : iconColor;

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Delete Budget", `Delete budget for "${budget.categoryName}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteBudget(budget.id) },
    ]);
  };

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card }]}
      onLongPress={handleLongPress}
      activeOpacity={0.85}
    >
      <View style={[styles.iconWrap, { backgroundColor: iconColor + "18" }]}>
        <Feather name={iconName as any} size={18} color={iconColor} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]}>{budget.categoryName}</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {formatAmount(spent)} of {formatAmount(budget.amount)}
        </Text>
        <View style={[styles.track, { backgroundColor: colors.secondary }]}>
          <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: barColor }]} />
        </View>
      </View>
      <CircularProgress pct={pct} color={barColor} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    gap: 12,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, gap: 4 },
  name: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  sub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  track: { height: 5, borderRadius: 3, overflow: "hidden", marginTop: 2 },
  fill: { height: 5, borderRadius: 3 },
});
