import { Feather } from "@expo/vector-icons";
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
import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

type ViewMode = "expense" | "income";

export default function AnalysisScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { categories, formatAmount, getMonthTransactions } = useFinance();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [mode, setMode] = useState<ViewMode>("expense");
  const [overviewExpanded, setOverviewExpanded] = useState(true);

  const monthTxs = useMemo(
    () => getMonthTransactions(selectedYear, selectedMonth + 1),
    [getMonthTransactions, selectedYear, selectedMonth]
  );

  const totalExpense = useMemo(
    () => monthTxs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
    [monthTxs]
  );
  const totalIncome = useMemo(
    () => monthTxs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
    [monthTxs]
  );
  const total = totalIncome - totalExpense;

  const breakdown = useMemo(() => {
    const txs = monthTxs.filter((t) => t.type === mode);
    const map: Record<string, number> = {};
    txs.forEach((t) => {
      map[t.category] = (map[t.category] ?? 0) + t.amount;
    });
    const totalAmt = Object.values(map).reduce((s, v) => s + v, 0);
    return Object.entries(map)
      .map(([cat, amt]) => {
        const catDef = categories.find((c) => c.name === cat);
        return {
          name: cat,
          amount: amt,
          percentage: totalAmt > 0 ? (amt / totalAmt) * 100 : 0,
          color: catDef?.color ?? "#9CA3AF",
          icon: catDef?.icon ?? "circle",
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [monthTxs, mode, categories]);

  const donutData = breakdown.map((b) => ({ label: b.name, value: b.amount, color: b.color }));

  function prevMonth() {
    if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y - 1); }
    else setSelectedMonth(m => m - 1);
  }
  function nextMonth() {
    if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1); }
    else setSelectedMonth(m => m + 1);
  }

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, backgroundColor: colors.background }]}>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>Analysis</Text>
      </View>

      {/* Month Navigator */}
      <View style={[styles.monthNav, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={prevMonth} hitSlop={12} style={styles.monthArrow}>
          <Feather name="chevron-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.monthText, { color: colors.foreground }]}>
          {MONTHS[selectedMonth]} {selectedYear}
        </Text>
        <TouchableOpacity onPress={nextMonth} hitSlop={12} style={styles.monthArrow}>
          <Feather name="chevron-right" size={20} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      {/* Summary Row */}
      <View style={[styles.summaryRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>EXPENSE</Text>
          <Text style={[styles.summaryAmount, { color: colors.expense }]}>{formatAmount(totalExpense)}</Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>INCOME</Text>
          <Text style={[styles.summaryAmount, { color: colors.income }]}>{formatAmount(totalIncome)}</Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>TOTAL</Text>
          <Text style={[styles.summaryAmount, { color: total >= 0 ? colors.income : colors.expense }]}>
            {total >= 0 ? "" : "-"}{formatAmount(Math.abs(total))}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
      >
        {/* Expense Overview Toggle */}
        <TouchableOpacity
          style={[styles.sectionHeader, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => setOverviewExpanded(!overviewExpanded)}
          activeOpacity={0.8}
        >
          <Text style={[styles.sectionHeaderText, { color: colors.foreground }]}>
            {mode === "expense" ? "EXPENSE OVERVIEW" : "INCOME OVERVIEW"}
          </Text>
          <Feather
            name={overviewExpanded ? "chevron-up" : "chevron-down"}
            size={16}
            color={colors.mutedForeground}
          />
        </TouchableOpacity>

        {overviewExpanded ? (
          <>
            {/* Mode toggle */}
            <View style={[styles.modeToggle, { backgroundColor: colors.muted }]}>
              {(["expense", "income"] as ViewMode[]).map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[
                    styles.modeBtn,
                    mode === m && { backgroundColor: m === "expense" ? colors.expense : colors.income },
                  ]}
                  onPress={() => setMode(m)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.modeBtnText, { color: mode === m ? "#FFF" : colors.mutedForeground }]}>
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {donutData.length === 0 ? (
              <View style={styles.emptyChart}>
                <Feather name="pie-chart" size={48} color={colors.border} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No {mode} data for this month
                </Text>
              </View>
            ) : (
              <>
                <DonutChart data={donutData} size={200} thickness={32} />
                {/* Category breakdown */}
                {breakdown.map((item) => (
                  <View
                    key={item.name}
                    style={[styles.catRow, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={[styles.catIcon, { backgroundColor: item.color + "22" }]}>
                      <Feather name={item.icon as any} size={16} color={item.color} />
                    </View>
                    <View style={styles.catInfo}>
                      <View style={styles.catTopRow}>
                        <Text style={[styles.catName, { color: colors.foreground }]}>{item.name}</Text>
                        <Text style={[styles.catAmount, { color: colors.foreground }]}>
                          {formatAmount(item.amount)}
                        </Text>
                      </View>
                      <View style={styles.catBarRow}>
                        <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
                          <View
                            style={[
                              styles.barFill,
                              { width: `${item.percentage}%`, backgroundColor: item.color },
                            ]}
                          />
                        </View>
                        <Text style={[styles.catPct, { color: colors.mutedForeground }]}>
                          {item.percentage.toFixed(1)}%
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </>
            )}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: { paddingHorizontal: 20, paddingBottom: 8 },
  screenTitle: { fontSize: 24, fontFamily: "Inter_700Bold" },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    gap: 16,
  },
  monthArrow: { padding: 4 },
  monthText: { fontSize: 16, fontFamily: "Inter_600SemiBold", minWidth: 140, textAlign: "center" },
  summaryRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 12,
  },
  summaryItem: { flex: 1, alignItems: "center", paddingVertical: 14, gap: 4 },
  summaryDivider: { width: 1, marginVertical: 10 },
  summaryLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  summaryAmount: { fontSize: 13, fontFamily: "Inter_700Bold" },
  content: { paddingHorizontal: 16, gap: 10 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  sectionHeaderText: { fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.8 },
  modeToggle: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  modeBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: "center" },
  modeBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  emptyChart: { alignItems: "center", paddingVertical: 40, gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  catIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  catInfo: { flex: 1, gap: 6 },
  catTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  catName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  catAmount: { fontSize: 13, fontFamily: "Inter_700Bold" },
  catBarRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  barTrack: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  barFill: { height: 6, borderRadius: 3 },
  catPct: { fontSize: 11, fontFamily: "Inter_500Medium", width: 42, textAlign: "right" },
});
