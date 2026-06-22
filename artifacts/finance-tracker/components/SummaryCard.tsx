import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface SummaryCardProps {
  label: string;
  amount: string;
  icon: string;
  iconColor: string;
  iconBg: string;
  trend?: string;
  trendUp?: boolean;
}

export function SummaryCard({ label, amount, icon, iconColor, iconBg, trend, trendUp }: SummaryCardProps) {
  const colors = useColors();

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Feather name={icon as any} size={18} color={iconColor} />
      </View>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.amount, { color: colors.foreground }]} numberOfLines={1}>{amount}</Text>
      {trend ? (
        <View style={styles.trendRow}>
          <Feather name={trendUp ? "trending-up" : "trending-down"} size={11} color={trendUp ? colors.income : colors.expense} />
          <Text style={[styles.trend, { color: trendUp ? colors.income : colors.expense }]}> {trend}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    gap: 6,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  label: { fontSize: 11, fontFamily: "Inter_500Medium", letterSpacing: 0.3, textTransform: "uppercase" },
  amount: { fontSize: 18, fontFamily: "Inter_700Bold" },
  trendRow: { flexDirection: "row", alignItems: "center" },
  trend: { fontSize: 11, fontFamily: "Inter_500Medium" },
});
