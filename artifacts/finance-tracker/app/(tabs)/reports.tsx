import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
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

import { DonutChart } from "@/components/DonutChart";
import { ALL_DEFAULT_CATEGORIES } from "@/constants/categories";
import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

type Period = "1m" | "3m" | "6m" | "12m";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function ReportsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getMonthTransactions, getMonthlyData, formatAmount, categories } = useFinance();
  const [tab, setTab] = useState<"expense" | "income">("expense");
  const [period, setPeriod] = useState<Period>("1m");
  const periodMonths: Record<Period, number> = { "1m": 1, "3m": 3, "6m": 6, "12m": 12 };

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  const now = new Date();
  const monthlyData = useMemo(() => getMonthlyData(periodMonths[period]), [getMonthlyData, period]);

  const allPeriodTx = useMemo(() => {
    const txs = [];
    for (let i = 0; i < periodMonths[period]; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      txs.push(...getMonthTransactions(d.getFullYear(), d.getMonth() + 1));
    }
    return txs;
  }, [getMonthTransactions, period]);

  const totalIncome = useMemo(() => monthlyData.reduce((s, m) => s + m.income, 0), [monthlyData]);
  const totalExpense = useMemo(() => monthlyData.reduce((s, m) => s + m.expense, 0), [monthlyData]);
  const netSavings = totalIncome - totalExpense;

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    allPeriodTx.filter((t) => t.type === tab).forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, val]) => {
        const catDef = [...categories, ...ALL_DEFAULT_CATEGORIES].find((c) => c.name === cat);
        return { label: cat, value: val, color: catDef?.color ?? "#8D96A0" };
      });
  }, [allPeriodTx, tab, categories]);

  const total = tab === "expense" ? totalExpense : totalIncome;

  const PERIODS: { key: Period; label: string }[] = [
    { key: "1m", label: "1M" },
    { key: "3m", label: "3M" },
    { key: "6m", label: "6M" },
    { key: "12m", label: "12M" },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, backgroundColor: colors.background }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Report</Text>
          <View style={[styles.periodPicker, { backgroundColor: colors.card }]}>
            {PERIODS.map((p) => (
              <TouchableOpacity
                key={p.key}
                style={[styles.periodBtn, period === p.key && { backgroundColor: colors.primary }]}
                onPress={() => setPeriod(p.key)}
              >
                <Text style={[styles.periodText, { color: period === p.key ? "#FFF" : colors.mutedForeground }]}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Expenses / Income toggle */}
        <View style={[styles.tabToggle, { backgroundColor: colors.card }]}>
          <TouchableOpacity
            style={[styles.tabBtn, tab === "expense" && { backgroundColor: colors.background }]}
            onPress={() => setTab("expense")}
          >
            <Text style={[styles.tabBtnText, { color: tab === "expense" ? colors.primary : colors.mutedForeground, fontFamily: tab === "expense" ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
              Expenses
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, tab === "income" && { backgroundColor: colors.background }]}
            onPress={() => setTab("income")}
          >
            <Text style={[styles.tabBtnText, { color: tab === "income" ? colors.primary : colors.mutedForeground, fontFamily: tab === "income" ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
              Income
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Main donut section */}
        <View style={[styles.donutCard, { backgroundColor: colors.card }]}>
          <View style={styles.donutCardTop}>
            <Text style={[styles.donutReportLabel, { color: colors.mutedForeground }]}>
              {tab === "expense" ? "Expenses" : "Income"} Report
            </Text>
            <TouchableOpacity style={[styles.chartTypeBtn, { backgroundColor: colors.secondary }]}>
              <Feather name="bar-chart-2" size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.donutRow}>
            <DonutChart
              data={categoryData}
              size={180}
              thickness={32}
              centerLabel={tab === "expense" ? "Total Expenses" : "Total Income"}
              centerValue={formatAmount(total)}
            />
          </View>

          {/* KPI row */}
          <View style={[styles.kpiRow, { borderTopColor: colors.border }]}>
            <View style={styles.kpi}>
              <Text style={[styles.kpiLabel, { color: colors.mutedForeground }]}>Income</Text>
              <Text style={[styles.kpiVal, { color: colors.income }]}>{formatAmount(totalIncome)}</Text>
            </View>
            <View style={[styles.kpiDivider, { backgroundColor: colors.border }]} />
            <View style={styles.kpi}>
              <Text style={[styles.kpiLabel, { color: colors.mutedForeground }]}>Expenses</Text>
              <Text style={[styles.kpiVal, { color: colors.expense }]}>{formatAmount(totalExpense)}</Text>
            </View>
            <View style={[styles.kpiDivider, { backgroundColor: colors.border }]} />
            <View style={styles.kpi}>
              <Text style={[styles.kpiLabel, { color: colors.mutedForeground }]}>Saved</Text>
              <Text style={[styles.kpiVal, { color: netSavings >= 0 ? colors.income : colors.expense }]}>
                {netSavings >= 0 ? "" : "−"}{formatAmount(Math.abs(netSavings))}
              </Text>
            </View>
          </View>
        </View>

        {/* Category breakdown */}
        <View style={styles.breakdownHeader}>
          <Text style={[styles.breakdownTitle, { color: colors.mutedForeground }]}>
            All {tab === "expense" ? "Expenses" : "Income"}
          </Text>
          <Text style={[styles.breakdownTotal, { color: colors.mutedForeground }]}>
            Total {formatAmount(total)}
          </Text>
        </View>

        {categoryData.map((item, i) => {
          const pct = total > 0 ? item.value / total : 0;
          const prevMonth = period === "1m" && i < 3;
          return (
            <View key={i} style={[styles.catRow, { backgroundColor: colors.card }]}>
              <View style={[styles.catDot, { backgroundColor: item.color + "22" }]}>
                <View style={[styles.dot, { backgroundColor: item.color }]} />
              </View>
              <View style={styles.catInfo}>
                <View style={styles.catTopRow}>
                  <Text style={[styles.catName, { color: colors.foreground }]} numberOfLines={1}>{item.label}</Text>
                  <Text style={[styles.catAmt, { color: colors.foreground }]}>{formatAmount(item.value)}</Text>
                </View>
                <View style={styles.catBottomRow}>
                  <Text style={[styles.catPct, { color: colors.mutedForeground }]}>
                    {(pct * 100).toFixed(0)}% of total
                  </Text>
                  <View style={[styles.miniTrack, { backgroundColor: colors.secondary }]}>
                    <View style={[styles.miniFill, { width: `${pct * 100}%`, backgroundColor: item.color }]} />
                  </View>
                </View>
              </View>
            </View>
          );
        })}

        {categoryData.length === 0 && (
          <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
            <Feather name="pie-chart" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No data for this period</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingBottom: 14, gap: 12 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  periodPicker: {
    flexDirection: "row",
    borderRadius: 10,
    padding: 3,
    gap: 2,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  periodBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 7 },
  periodText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  tabToggle: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    gap: 4,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: "center" },
  tabBtnText: { fontSize: 14 },
  content: { paddingHorizontal: 16, gap: 10 },
  donutCard: {
    borderRadius: 20,
    padding: 16,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  donutCardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  donutReportLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  chartTypeBtn: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  donutRow: { alignItems: "center", marginBottom: 16 },
  kpiRow: { flexDirection: "row", borderTopWidth: 1, paddingTop: 14 },
  kpi: { flex: 1, alignItems: "center", gap: 4 },
  kpiLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  kpiVal: { fontSize: 14, fontFamily: "Inter_700Bold" },
  kpiDivider: { width: 1, marginVertical: 4 },
  breakdownHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 4 },
  breakdownTitle: { fontSize: 12, fontFamily: "Inter_500Medium" },
  breakdownTotal: { fontSize: 12, fontFamily: "Inter_500Medium" },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    gap: 12,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  catDot: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  dot: { width: 10, height: 10, borderRadius: 5 },
  catInfo: { flex: 1, gap: 6 },
  catTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  catName: { fontSize: 14, fontFamily: "Inter_500Medium", flex: 1 },
  catAmt: { fontSize: 14, fontFamily: "Inter_700Bold" },
  catBottomRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  catPct: { fontSize: 11, fontFamily: "Inter_400Regular", minWidth: 70 },
  miniTrack: { flex: 1, height: 4, borderRadius: 2, overflow: "hidden" },
  miniFill: { height: 4, borderRadius: 2 },
  emptyCard: { borderRadius: 20, padding: 40, alignItems: "center", gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
