import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BudgetCard } from "@/components/BudgetCard";
import { EmptyState } from "@/components/EmptyState";
import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

export default function BudgetsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { budgets, formatAmount, getBudgetSpent } = useFinance();

  const totalBudgeted = useMemo(() => budgets.reduce((s, b) => s + b.amount, 0), [budgets]);
  const totalSpent = useMemo(
    () => budgets.reduce((s, b) => s + getBudgetSpent(b), 0),
    [budgets, getBudgetSpent]
  );
  const overBudget = useMemo(
    () => budgets.filter((b) => getBudgetSpent(b) >= b.amount).length,
    [budgets, getBudgetSpent]
  );

  const topInsetPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topInsetPad + 16, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Budgets</Text>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/add-budget")}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={18} color={colors.primaryForeground} />
            <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>New Budget</Text>
          </TouchableOpacity>
        </View>

        {/* Overview card */}
        {budgets.length > 0 ? (
          <View style={[styles.overview, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.overviewItem}>
              <Text style={[styles.overviewVal, { color: colors.foreground }]}>
                {formatAmount(totalSpent)}
              </Text>
              <Text style={[styles.overviewLabel, { color: colors.mutedForeground }]}>
                Total Spent
              </Text>
            </View>
            <View style={[styles.vDivider, { backgroundColor: colors.border }]} />
            <View style={styles.overviewItem}>
              <Text style={[styles.overviewVal, { color: colors.foreground }]}>
                {formatAmount(totalBudgeted)}
              </Text>
              <Text style={[styles.overviewLabel, { color: colors.mutedForeground }]}>
                Total Budgeted
              </Text>
            </View>
            <View style={[styles.vDivider, { backgroundColor: colors.border }]} />
            <View style={styles.overviewItem}>
              <Text
                style={[
                  styles.overviewVal,
                  { color: overBudget > 0 ? colors.expense : colors.income },
                ]}
              >
                {overBudget}
              </Text>
              <Text style={[styles.overviewLabel, { color: colors.mutedForeground }]}>
                Over Budget
              </Text>
            </View>
          </View>
        ) : null}

        {/* Budget progress overall */}
        {budgets.length > 0 ? (
          <View style={styles.progressSection}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Overall Progress
            </Text>
            <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min((totalSpent / Math.max(totalBudgeted, 1)) * 100, 100)}%`,
                    backgroundColor:
                      totalSpent / Math.max(totalBudgeted, 1) >= 1
                        ? colors.expense
                        : totalSpent / Math.max(totalBudgeted, 1) >= 0.75
                        ? "#F7DC6F"
                        : colors.income,
                  },
                ]}
              />
            </View>
            <View style={styles.progressLabels}>
              <Text style={[styles.progLabel, { color: colors.mutedForeground }]}>
                {formatAmount(totalSpent)} spent
              </Text>
              <Text style={[styles.progLabel, { color: colors.mutedForeground }]}>
                {formatAmount(totalBudgeted - totalSpent >= 0 ? totalBudgeted - totalSpent : 0)} left
              </Text>
            </View>
          </View>
        ) : null}

        {/* Budget list */}
        <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 8 }]}>
          {budgets.length > 0 ? "Your Budgets" : ""}
        </Text>
        {budgets.length === 0 ? (
          <EmptyState
            icon="target"
            title="No budgets yet"
            description="Set spending limits for your categories to stay on track"
            actionLabel="Create Budget"
            onAction={() => router.push("/add-budget")}
          />
        ) : (
          budgets.map((b) => <BudgetCard key={b.id} budget={b} />)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 0 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  overview: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  overviewItem: { flex: 1, alignItems: "center", gap: 4 },
  overviewVal: { fontSize: 17, fontFamily: "Inter_700Bold" },
  overviewLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  vDivider: { width: 1, marginVertical: 4 },
  progressSection: { marginBottom: 16, gap: 8 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 0 },
  progressTrack: { height: 8, borderRadius: 4, overflow: "hidden" },
  progressFill: { height: 8, borderRadius: 4 },
  progressLabels: { flexDirection: "row", justifyContent: "space-between" },
  progLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
