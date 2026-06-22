import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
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

export default function PlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { budgets, formatAmount, getBudgetSpent } = useFinance();

  const totalBudgeted = useMemo(() => budgets.reduce((s, b) => s + b.amount, 0), [budgets]);
  const totalSpent = useMemo(() => budgets.reduce((s, b) => s + getBudgetSpent(b), 0), [budgets, getBudgetSpent]);
  const pctUsed = totalBudgeted > 0 ? Math.min(totalSpent / totalBudgeted, 1) : 0;
  const overBudget = useMemo(() => budgets.filter((b) => getBudgetSpent(b) >= b.amount).length, [budgets, getBudgetSpent]);

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>My Plan</Text>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/add-budget")}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Overview gradient card */}
        {budgets.length > 0 ? (
          <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.overviewCard}
          >
            <Text style={styles.overviewLabel}>Budget Overview</Text>
            <Text style={styles.overviewAmount}>{formatAmount(totalSpent)}</Text>
            <Text style={styles.overviewSub}>of {formatAmount(totalBudgeted)} budgeted</Text>

            {/* Progress bar */}
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${pctUsed * 100}%`,
                    backgroundColor: pctUsed >= 1 ? "#F43F5E" : pctUsed >= 0.75 ? "#F59E0B" : "#A7F3D0",
                  },
                ]}
              />
            </View>
            <View style={styles.progressLabels}>
              <Text style={styles.progressLeft}>{formatAmount(Math.max(totalBudgeted - totalSpent, 0))} left</Text>
              <Text style={styles.progressPct}>{Math.round(pctUsed * 100)}% used</Text>
            </View>

            {/* Stats row */}
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statVal}>{budgets.length}</Text>
                <Text style={styles.statLabel}>Budgets</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text style={styles.statVal}>{budgets.length - overBudget}</Text>
                <Text style={styles.statLabel}>On Track</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text style={[styles.statVal, overBudget > 0 && { color: "#FCA5A5" }]}>{overBudget}</Text>
                <Text style={styles.statLabel}>Over Budget</Text>
              </View>
            </View>
          </LinearGradient>
        ) : null}

        {/* Budgets section */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Budgets</Text>
          <TouchableOpacity onPress={() => router.push("/add-budget")}>
            <Text style={[styles.viewAll, { color: colors.primary }]}>View All</Text>
          </TouchableOpacity>
        </View>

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
  content: { paddingHorizontal: 16, gap: 14 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  overviewCard: {
    borderRadius: 20,
    padding: 20,
    gap: 8,
  },
  overviewLabel: { color: "rgba(255,255,255,0.7)", fontSize: 13, fontFamily: "Inter_400Regular" },
  overviewAmount: { color: "#FFF", fontSize: 32, fontFamily: "Inter_700Bold" },
  overviewSub: { color: "rgba(255,255,255,0.7)", fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 8 },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.2)", overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },
  progressLabels: { flexDirection: "row", justifyContent: "space-between" },
  progressLeft: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_500Medium" },
  progressPct: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_500Medium" },
  statsRow: { flexDirection: "row", marginTop: 8, backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 12, padding: 12 },
  stat: { flex: 1, alignItems: "center", gap: 2 },
  statVal: { color: "#FFF", fontSize: 18, fontFamily: "Inter_700Bold" },
  statLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "Inter_400Regular" },
  statDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.2)", marginVertical: 4 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  viewAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
});
