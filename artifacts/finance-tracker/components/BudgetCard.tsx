import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ALL_DEFAULT_CATEGORIES } from "@/constants/categories";
import { Budget, useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

interface BudgetCardProps {
  budget: Budget;
}

export function BudgetCard({ budget }: BudgetCardProps) {
  const colors = useColors();
  const { formatAmount, getBudgetSpent, categories, deleteBudget } = useFinance();

  const cat = [...categories, ...ALL_DEFAULT_CATEGORIES].find(
    (c) => c.name === budget.categoryName
  );
  const iconName = cat?.icon ?? "circle";
  const iconColor = cat?.color ?? "#8D96A0";

  const spent = getBudgetSpent(budget);
  const pct = Math.min(spent / budget.amount, 1);
  const remaining = budget.amount - spent;

  const barColor =
    pct >= 1 ? colors.expense : pct >= 0.75 ? "#F7DC6F" : colors.income;

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Delete Budget", `Delete budget for "${budget.categoryName}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteBudget(budget.id) },
    ]);
  };

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onLongPress={handleLongPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <View style={styles.left}>
          <View style={[styles.iconWrap, { backgroundColor: iconColor + "22" }]}>
            <Feather name={iconName as any} size={18} color={iconColor} />
          </View>
          <View>
            <Text style={[styles.name, { color: colors.foreground }]}>{budget.categoryName}</Text>
            <Text style={[styles.period, { color: colors.mutedForeground }]}>
              {budget.period === "monthly" ? "Monthly" : "Weekly"} budget
            </Text>
          </View>
        </View>
        <View style={styles.amounts}>
          <Text style={[styles.spent, { color: pct >= 1 ? colors.expense : colors.foreground }]}>
            {formatAmount(spent)}
          </Text>
          <Text style={[styles.total, { color: colors.mutedForeground }]}>
            of {formatAmount(budget.amount)}
          </Text>
        </View>
      </View>

      <View style={[styles.track, { backgroundColor: colors.muted }]}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: barColor }]} />
      </View>

      <View style={styles.footer}>
        <Text style={[styles.pctText, { color: colors.mutedForeground }]}>
          {Math.round(pct * 100)}% used
        </Text>
        {remaining >= 0 ? (
          <Text style={[styles.remaining, { color: colors.mutedForeground }]}>
            {formatAmount(remaining)} left
          </Text>
        ) : (
          <Text style={[styles.remaining, { color: colors.expense }]}>
            {formatAmount(-remaining)} over
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 12,
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  period: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  amounts: {
    alignItems: "flex-end",
  },
  spent: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  total: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: 6,
    borderRadius: 3,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  pctText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  remaining: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
});
