import React, { useMemo, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BarChart } from "@/components/BarChart";
import { DonutChart } from "@/components/DonutChart";
import { ALL_DEFAULT_CATEGORIES } from "@/constants/categories";
import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

type Period = "1m" | "3m" | "6m" | "12m";

export default function ReportsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getMonthTransactions, getMonthlyData, formatAmount, categories } = useFinance();
  const [period, setPeriod] = useState<Period>("3m");

  const periodMonths: Record<Period, number> = { "1m": 1, "3m": 3, "6m": 6, "12m": 12 };

  const now = new Date();
  const thisMonth = useMemo(
    () => getMonthTransactions(now.getFullYear(), now.getMonth() + 1),
    [getMonthTransactions]
  );
  const monthlyData = useMemo(
    () => getMonthlyData(periodMonths[period]),
    [getMonthlyData, period]
  );

  const totalIncome = useMemo(
    () => monthlyData.reduce((s, m) => s + m.income, 0),
    [monthlyData]
  );
  const totalExpense = useMemo(
    () => monthlyData.reduce((s, m) => s + m.expense, 0),
    [monthlyData]
  );
  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

  const expenseCategoryTotals = useMemo(() => {
    const now = new Date();
    const allTx = [];
    for (let i = 0; i < periodMonths[period]; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      allTx.push(...getMonthTransactions(d.getFullYear(), d.getMonth() + 1));
    }
    const map: Record<string, number> = {};
    allTx.filter((t) => t.type === "expense").forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([cat, val]) => {
        const catDef = [...categories, ...ALL_DEFAULT_CATEGORIES].find((c) => c.name === cat);
        return { label: cat, value: val, color: catDef?.color ?? "#8D96A0" };
      });
  }, [getMonthTransactions, period, categories]);

  const incomeCategoryTotals = useMemo(() => {
    const now = new Date();
    const allTx = [];
    for (let i = 0; i < periodMonths[period]; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      allTx.push(...getMonthTransactions(d.getFullYear(), d.getMonth() + 1));
    }
    const map: Record<string, number> = {};
    allTx.filter((t) => t.type === "income").forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([cat, val]) => {
        const catDef = [...categories, ...ALL_DEFAULT_CATEGORIES].find((c) => c.name === cat);
        return { label: cat, value: val, color: catDef?.color ?? "#8D96A0" };
      });
  }, [getMonthTransactions, period, categories]);

  const topInsetPad = Platform.OS === "web" ? 67 : insets.top;
  const PERIODS: { key: Period; label: string }[] = [
    { key: "1m", label: "1M" },
    { key: "3m", label: "3M" },
    { key: "6m", label: "6M" },
    { key: "12m", label: "12M" },
  ];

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
          <Text style={[styles.title, { color: colors.foreground }]}>Reports</Text>
          <View style={[styles.periodPicker, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            {PERIODS.map((p) => (
              <TouchableOpacity
                key={p.key}
                style={[
                  styles.periodBtn,
                  period === p.key && { backgroundColor: colors.primary },
                ]}
                onPress={() => setPeriod(p.key)}
              >
                <Text
                  style={[
                    styles.periodText,
                    { color: period === p.key ? colors.primaryForeground : colors.mutedForeground },
                  ]}
                >
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* KPI Cards */}
        <View style={[styles.kpiRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.kpi}>
            <Text style={[styles.kpiVal, { color: colors.income }]}>{formatAmount(totalIncome)}</Text>
            <Text style={[styles.kpiLabel, { color: colors.mutedForeground }]}>Income</Text>
          </View>
          <View style={[styles.kpiDivider, { backgroundColor: colors.border }]} />
          <View style={styles.kpi}>
            <Text style={[styles.kpiVal, { color: colors.expense }]}>{formatAmount(totalExpense)}</Text>
            <Text style={[styles.kpiLabel, { color: colors.mutedForeground }]}>Expenses</Text>
          </View>
          <View style={[styles.kpiDivider, { backgroundColor: colors.border }]} />
          <View style={styles.kpi}>
            <Text style={[styles.kpiVal, { color: netSavings >= 0 ? colors.income : colors.expense }]}>
              {netSavings >= 0 ? "" : "−"}{formatAmount(Math.abs(netSavings))}
            </Text>
            <Text style={[styles.kpiLabel, { color: colors.mutedForeground }]}>Net Saved</Text>
          </View>
        </View>

        {/* Savings rate */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Savings Rate</Text>
            <Text
              style={[
                styles.kpiVal,
                { color: savingsRate >= 0 ? colors.income : colors.expense },
              ]}
            >
              {savingsRate.toFixed(1)}%
            </Text>
          </View>
          <View style={[styles.track, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.trackFill,
                {
                  width: `${Math.min(Math.max(savingsRate, 0), 100)}%`,
                  backgroundColor: savingsRate >= 20 ? colors.income : savingsRate >= 10 ? "#F7DC6F" : colors.expense,
                },
              ]}
            />
          </View>
          <Text style={[styles.trackHint, { color: colors.mutedForeground }]}>
            {savingsRate >= 20 ? "Great savings habit!" : savingsRate >= 10 ? "Room for improvement" : "Try to save more"}
          </Text>
        </View>

        {/* Monthly Bar Chart */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Income vs Expenses</Text>
          <BarChart data={monthlyData} height={160} />
        </View>

        {/* Expense Breakdown */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Expense Breakdown</Text>
          <View style={styles.donutSection}>
            <DonutChart
              data={expenseCategoryTotals}
              size={140}
              thickness={24}
              centerLabel="Expenses"
              centerValue={formatAmount(totalExpense)}
            />
            <View style={styles.legendList}>
              {expenseCategoryTotals.map((item, i) => (
                <View key={i} style={styles.legendRow}>
                  <View style={[styles.dot, { backgroundColor: item.color }]} />
                  <Text style={[styles.legendLabel, { color: colors.foreground }]} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <Text style={[styles.legendAmt, { color: colors.mutedForeground }]}>
                    {((item.value / Math.max(totalExpense, 1)) * 100).toFixed(0)}%
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Income Sources */}
        {incomeCategoryTotals.length > 0 ? (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Income Sources</Text>
            <View style={styles.donutSection}>
              <DonutChart
                data={incomeCategoryTotals}
                size={140}
                thickness={24}
                centerLabel="Income"
                centerValue={formatAmount(totalIncome)}
              />
              <View style={styles.legendList}>
                {incomeCategoryTotals.map((item, i) => (
                  <View key={i} style={styles.legendRow}>
                    <View style={[styles.dot, { backgroundColor: item.color }]} />
                    <Text style={[styles.legendLabel, { color: colors.foreground }]} numberOfLines={1}>
                      {item.label}
                    </Text>
                    <Text style={[styles.legendAmt, { color: colors.mutedForeground }]}>
                      {formatAmount(item.value)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        ) : null}

        {/* Top Expenses */}
        {expenseCategoryTotals.length > 0 ? (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Top Categories</Text>
            {expenseCategoryTotals.map((item, i) => {
              const pct = totalExpense > 0 ? item.value / totalExpense : 0;
              return (
                <View key={i} style={styles.catRow}>
                  <View style={styles.catLeft}>
                    <View style={[styles.dot, { backgroundColor: item.color, width: 10, height: 10, borderRadius: 5 }]} />
                    <Text style={[styles.catName, { color: colors.foreground }]} numberOfLines={1}>
                      {item.label}
                    </Text>
                  </View>
                  <View style={styles.catRight}>
                    <Text style={[styles.catAmt, { color: colors.foreground }]}>{formatAmount(item.value)}</Text>
                    <View style={[styles.miniTrack, { backgroundColor: colors.muted }]}>
                      <View style={[styles.miniFill, { width: `${pct * 100}%`, backgroundColor: item.color }]} />
                    </View>
                    <Text style={[styles.catPct, { color: colors.mutedForeground }]}>
                      {(pct * 100).toFixed(0)}%
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  periodPicker: { flexDirection: "row", borderRadius: 10, borderWidth: 1, padding: 3, gap: 2 },
  periodBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 7 },
  periodText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  kpiRow: { flexDirection: "row", borderRadius: 16, borderWidth: 1, padding: 16 },
  kpi: { flex: 1, alignItems: "center", gap: 4 },
  kpiVal: { fontSize: 15, fontFamily: "Inter_700Bold" },
  kpiLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  kpiDivider: { width: 1, marginVertical: 4 },
  section: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 12 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  track: { height: 8, borderRadius: 4, overflow: "hidden" },
  trackFill: { height: 8, borderRadius: 4 },
  trackHint: { fontSize: 12, fontFamily: "Inter_400Regular" },
  donutSection: { flexDirection: "row", alignItems: "center", gap: 16 },
  legendList: { flex: 1, gap: 8 },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  legendLabel: { flex: 1, fontSize: 12, fontFamily: "Inter_500Medium" },
  legendAmt: { fontSize: 12, fontFamily: "Inter_400Regular" },
  catRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  catLeft: { flexDirection: "row", alignItems: "center", gap: 8, width: 130 },
  catName: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  catRight: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  catAmt: { fontSize: 13, fontFamily: "Inter_600SemiBold", minWidth: 70, textAlign: "right" },
  miniTrack: { flex: 1, height: 4, borderRadius: 2, overflow: "hidden" },
  miniFill: { height: 4, borderRadius: 2 },
  catPct: { fontSize: 11, fontFamily: "Inter_400Regular", minWidth: 32, textAlign: "right" },
});
