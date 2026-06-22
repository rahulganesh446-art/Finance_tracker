import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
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

import { EmptyState } from "@/components/EmptyState";
import { TransactionItem } from "@/components/TransactionItem";
import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { transactions, formatAmount, getMonthTransactions } = useFinance();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const monthTxs = useMemo(
    () => getMonthTransactions(selectedYear, selectedMonth + 1),
    [getMonthTransactions, selectedYear, selectedMonth]
  );

  const totalIncome = useMemo(
    () => monthTxs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
    [monthTxs]
  );
  const totalExpense = useMemo(
    () => monthTxs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
    [monthTxs]
  );
  const balance = useMemo(
    () => transactions.reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0),
    [transactions]
  );

  const recentTxs = useMemo(
    () => [...monthTxs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8),
    [monthTxs]
  );

  function prevMonth() {
    if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y - 1); }
    else setSelectedMonth(m => m - 1);
  }
  function nextMonth() {
    const today = new Date();
    if (selectedYear > today.getFullYear() || (selectedYear === today.getFullYear() && selectedMonth >= today.getMonth())) return;
    if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1); }
    else setSelectedMonth(m => m + 1);
  }

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Gradient Header Card */}
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: topPad + 16 }]}
        >
          {/* Top row */}
          <View style={styles.headerTop}>
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Feather name="user" size={20} color="#7C3AED" />
              </View>
            </View>
            <TouchableOpacity style={styles.monthBtn} onPress={() => {}}>
              <TouchableOpacity onPress={prevMonth} hitSlop={8}>
                <Feather name="chevron-left" size={16} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
              <Text style={styles.monthText}>
                {MONTHS[selectedMonth]} {selectedYear}
              </Text>
              <TouchableOpacity onPress={nextMonth} hitSlop={8}>
                <Feather name="chevron-right" size={16} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
            </TouchableOpacity>
            <TouchableOpacity style={styles.bellBtn}>
              <Feather name="bell" size={20} color="rgba(255,255,255,0.9)" />
            </TouchableOpacity>
          </View>

          {/* Balance */}
          <View style={styles.balanceSection}>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceAmount}>
              {balance >= 0 ? "" : "−"}{formatAmount(Math.abs(balance))}
            </Text>
            <Text style={styles.balanceSub}>
              {monthTxs.length} transactions this month
            </Text>
          </View>

          {/* Income / Expense mini cards */}
          <View style={styles.miniCards}>
            <View style={styles.miniCard}>
              <View style={styles.miniIcon}>
                <Feather name="arrow-down-left" size={14} color="#10B981" />
              </View>
              <View>
                <Text style={styles.miniLabel}>Income</Text>
                <Text style={styles.miniAmount}>{formatAmount(totalIncome)}</Text>
              </View>
            </View>
            <View style={[styles.miniDivider]} />
            <View style={styles.miniCard}>
              <View style={[styles.miniIcon, { backgroundColor: "rgba(244,63,94,0.2)" }]}>
                <Feather name="arrow-up-right" size={14} color="#F43F5E" />
              </View>
              <View>
                <Text style={styles.miniLabel}>Expenses</Text>
                <Text style={styles.miniAmount}>{formatAmount(totalExpense)}</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Your Money section */}
        <View style={styles.body}>
          {/* Quick stats row */}
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <View style={[styles.statIcon, { backgroundColor: "#D1FAE5" }]}>
                <Feather name="trending-up" size={16} color="#10B981" />
              </View>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Savings</Text>
              <Text style={[styles.statVal, { color: colors.foreground }]}>
                {totalIncome > 0 ? `${Math.round(((totalIncome - totalExpense) / totalIncome) * 100)}%` : "0%"}
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <View style={[styles.statIcon, { backgroundColor: "#EDE9FE" }]}>
                <Feather name="activity" size={16} color="#7C3AED" />
              </View>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Transactions</Text>
              <Text style={[styles.statVal, { color: colors.foreground }]}>{monthTxs.length}</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <View style={[styles.statIcon, { backgroundColor: "#FEE2E2" }]}>
                <Feather name="percent" size={16} color="#F43F5E" />
              </View>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Spent</Text>
              <Text style={[styles.statVal, { color: colors.foreground }]}>
                {totalIncome > 0 ? `${Math.min(Math.round((totalExpense / totalIncome) * 100), 999)}%` : "—"}
              </Text>
            </View>
          </View>

          {/* Transactions */}
          <View style={styles.txSection}>
            <View style={styles.txHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Transactions</Text>
              <TouchableOpacity onPress={() => router.push("/(tabs)/transactions")}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>For the Period</Text>
              </TouchableOpacity>
            </View>

            {recentTxs.length === 0 ? (
              <EmptyState
                icon="inbox"
                title="No transactions yet"
                description="Tap + to add your first transaction"
              />
            ) : (
              recentTxs.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  onPress={() =>
                    router.push({ pathname: "/add-transaction", params: { id: tx.id } })
                  }
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  avatarWrap: {},
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },
  monthBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  monthText: {
    color: "#FFF",
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  bellBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  balanceSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  balanceLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 6,
  },
  balanceAmount: {
    color: "#FFFFFF",
    fontSize: 38,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  balanceSub: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  miniCards: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    padding: 16,
    gap: 0,
  },
  miniCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  miniDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginVertical: 4,
    marginHorizontal: 8,
  },
  miniIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(16,185,129,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  miniLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  miniAmount: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    gap: 6,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statLabel: { fontSize: 10, fontFamily: "Inter_400Regular", textAlign: "center" },
  statVal: { fontSize: 16, fontFamily: "Inter_700Bold" },
  txSection: { gap: 0 },
  txHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  seeAll: { fontSize: 12, fontFamily: "Inter_500Medium" },
});
