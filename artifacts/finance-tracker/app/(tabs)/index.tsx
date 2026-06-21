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

import { BarChart } from "@/components/BarChart";
import { DonutChart } from "@/components/DonutChart";
import { EmptyState } from "@/components/EmptyState";
import { FAB } from "@/components/FAB";
import { SummaryCard } from "@/components/SummaryCard";
import { TransactionItem } from "@/components/TransactionItem";
import { ALL_DEFAULT_CATEGORIES } from "@/constants/categories";
import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { transactions, formatAmount, getMonthTransactions, getMonthlyData, categories } =
    useFinance();

  const now = new Date();
  const thisMonth = useMemo(
    () => getMonthTransactions(now.getFullYear(), now.getMonth() + 1),
    [getMonthTransactions, now.getFullYear(), now.getMonth()]
  );

  const totalIncome = useMemo(
    () => thisMonth.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
    [thisMonth]
  );
  const totalExpense = useMemo(
    () => thisMonth.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
    [thisMonth]
  );
  const balance = useMemo(
    () => transactions.reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0),
    [transactions]
  );
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  const recentTransactions = useMemo(
    () => [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    [transactions]
  );

  const categoryTotals = useMemo(() => {
    const map: Record<string, number> = {};
    thisMonth
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([cat, val]) => {
        const catDef = [...categories, ...ALL_DEFAULT_CATEGORIES].find(
          (c) => c.name === cat
        );
        return { label: cat, value: val, color: catDef?.color ?? "#8D96A0" };
      });
  }, [thisMonth, categories]);

  const monthlyData = useMemo(() => getMonthlyData(6), [getMonthlyData]);

  const topInsetPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: topInsetPad + 16, paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
              {now.toLocaleString("en-US", { month: "long", year: "numeric" })}
            </Text>
            <Text style={[styles.balanceLabel, { color: colors.foreground }]}>Net Balance</Text>
            <Text
              style={[
                styles.balanceAmount,
                { color: balance >= 0 ? colors.income : colors.expense },
              ]}
            >
              {balance >= 0 ? "" : "−"}{formatAmount(Math.abs(balance))}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/add-transaction")}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={22} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>

        {/* Summary Cards */}
        <View style={styles.cards}>
          <SummaryCard
            label="Income"
            amount={formatAmount(totalIncome)}
            icon="arrow-down-circle"
            iconColor={colors.income}
            iconBg={colors.incomeBackground}
          />
          <SummaryCard
            label="Expenses"
            amount={formatAmount(totalExpense)}
            icon="arrow-up-circle"
            iconColor={colors.expense}
            iconBg={colors.expenseBackground}
          />
        </View>
        <View style={styles.cards}>
          <SummaryCard
            label="Savings"
            amount={`${savingsRate.toFixed(0)}%`}
            icon="trending-up"
            iconColor="#00C896"
            iconBg={colors.incomeBackground}
          />
          <SummaryCard
            label="This Month"
            amount={`${thisMonth.length} tx`}
            icon="activity"
            iconColor="#45B7D1"
            iconBg={"#45B7D122"}
          />
        </View>

        {/* Spending by Category */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Spending by Category
          </Text>
          {categoryTotals.length > 0 ? (
            <View style={styles.donutRow}>
              <DonutChart
                data={categoryTotals}
                size={148}
                thickness={26}
                centerLabel="Total"
                centerValue={formatAmount(totalExpense)}
              />
              <View style={styles.legend}>
                {categoryTotals.map((item, i) => (
                  <View key={i} style={styles.legendItem}>
                    <View style={[styles.dot, { backgroundColor: item.color }]} />
                    <Text style={[styles.legendLabel, { color: colors.foreground }]} numberOfLines={1}>
                      {item.label}
                    </Text>
                    <Text style={[styles.legendVal, { color: colors.mutedForeground }]}>
                      {formatAmount(item.value)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <EmptyState icon="pie-chart" title="No expenses yet" description="Add your first expense to see the breakdown" />
          )}
        </View>

        {/* Monthly Overview */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            6-Month Overview
          </Text>
          <BarChart data={monthlyData} height={140} />
        </View>

        {/* Recent Transactions */}
        <View style={styles.recentHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Recent Transactions
          </Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/transactions")}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
          </TouchableOpacity>
        </View>
        {recentTransactions.length > 0 ? (
          recentTransactions.map((tx) => (
            <TransactionItem
              key={tx.id}
              transaction={tx}
              onPress={() => router.push({ pathname: "/add-transaction", params: { id: tx.id } })}
            />
          ))
        ) : (
          <EmptyState
            icon="list"
            title="No transactions yet"
            description="Tap + to add your first transaction"
            actionLabel="Add Transaction"
            onAction={() => router.push("/add-transaction")}
          />
        )}
      </ScrollView>
      <FAB />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16 },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  greeting: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 2 },
  balanceLabel: { fontSize: 14, fontFamily: "Inter_500Medium", marginBottom: 4 },
  balanceAmount: { fontSize: 34, fontFamily: "Inter_700Bold" },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  cards: { flexDirection: "row", gap: 10, marginBottom: 10 },
  section: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
    gap: 14,
  },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  donutRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  legend: { flex: 1, gap: 8 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  legendLabel: { flex: 1, fontSize: 12, fontFamily: "Inter_500Medium" },
  legendVal: { fontSize: 12, fontFamily: "Inter_400Regular" },
  recentHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
});
