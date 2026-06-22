import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

const TUTORIAL_STEPS = [
  {
    icon: "tag" as const,
    title: "Categories",
    body: "Organize your spending into categories like Food, Transport, Bills, and more. You can add custom categories too.",
  },
  {
    icon: "credit-card" as const,
    title: "Accounts",
    body: "Track money across multiple accounts — Card, Cash, Savings — and see your full financial picture.",
  },
  {
    icon: "grid" as const,
    title: "Budgets",
    body: "Set monthly spending limits per category and get a clear view of where your money goes.",
  },
];

export default function RecordsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { transactions, categories, accounts, formatAmount, getMonthTransactions, settings, updateSettings, isLoaded } = useFinance();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [tutorialStep, setTutorialStep] = useState(0);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (isLoaded) {
      setShowTutorial(!settings.tutorialComplete);
    }
  }, [isLoaded, settings.tutorialComplete]);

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

  const grouped = useMemo(() => {
    const map: Record<string, typeof transactions> = {};
    monthTxs.forEach((tx) => {
      if (!map[tx.date]) map[tx.date] = [];
      map[tx.date].push(tx);
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [monthTxs]);

  function prevMonth() {
    if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y - 1); }
    else setSelectedMonth(m => m - 1);
  }
  function nextMonth() {
    if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1); }
    else setSelectedMonth(m => m + 1);
  }

  function formatDateHeader(dateStr: string) {
    const d = new Date(dateStr + "T00:00:00");
    const day = d.getDate();
    const month = MONTHS[d.getMonth()].slice(0, 3);
    const dayName = DAYS[d.getDay()];
    return `${month} ${day}, ${dayName}`;
  }

  function closeTutorial() {
    updateSettings({ tutorialComplete: true });
    setShowTutorial(false);
  }
  function nextTutorial() {
    if (tutorialStep < TUTORIAL_STEPS.length - 1) {
      setTutorialStep(s => s + 1);
    } else {
      closeTutorial();
    }
  }

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  const getCategoryIcon = (catName: string) => {
    const cat = categories.find((c) => c.name === catName);
    return { icon: cat?.icon ?? "circle", color: cat?.color ?? colors.mutedForeground };
  };

  const getAccountName = (accountId: string) => {
    return accounts.find((a) => a.id === accountId)?.name ?? "Unknown";
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => setShowSettings(true)} hitSlop={12}>
          <Feather name="menu" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.logoText, { color: colors.primary }]}>MyMoney</Text>
        <TouchableOpacity hitSlop={12}>
          <Feather name="search" size={22} color={colors.foreground} />
        </TouchableOpacity>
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
          <Text style={[styles.summaryAmount, { color: colors.expense }]}>
            {formatAmount(totalExpense)}
          </Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>INCOME</Text>
          <Text style={[styles.summaryAmount, { color: colors.income }]}>
            {formatAmount(totalIncome)}
          </Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>TOTAL</Text>
          <Text style={[styles.summaryAmount, { color: total >= 0 ? colors.income : colors.expense }]}>
            {total >= 0 ? "" : "-"}{formatAmount(Math.abs(total))}
          </Text>
        </View>
      </View>

      {/* Transaction List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
      >
        {grouped.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="inbox" size={52} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No record in this month
            </Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Tap + to add new expense or income
            </Text>
          </View>
        ) : (
          grouped.map(([date, txs]) => (
            <View key={date} style={styles.dateGroup}>
              <Text style={[styles.dateHeader, { color: colors.mutedForeground }]}>
                {formatDateHeader(date)}
              </Text>
              {txs.map((tx) => {
                const { icon, color } = getCategoryIcon(tx.category);
                return (
                  <TouchableOpacity
                    key={tx.id}
                    style={[styles.txRow, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => router.push({ pathname: "/add-transaction", params: { id: tx.id } })}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.catIcon, { backgroundColor: color + "22" }]}>
                      <Feather name={icon as any} size={18} color={color} />
                    </View>
                    <View style={styles.txInfo}>
                      <Text style={[styles.txCat, { color: colors.foreground }]}>{tx.category}</Text>
                      <View style={styles.txAccRow}>
                        <Feather name="credit-card" size={11} color={colors.mutedForeground} />
                        <Text style={[styles.txAcc, { color: colors.mutedForeground }]}>
                          {getAccountName(tx.accountId)}
                        </Text>
                        {tx.description ? (
                          <Text style={[styles.txDesc, { color: colors.mutedForeground }]} numberOfLines={1}>
                            · {tx.description}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.txAmount,
                        { color: tx.type === "income" ? colors.income : colors.expense },
                      ]}
                    >
                      {tx.type === "income" ? "+" : "-"}{formatAmount(tx.amount)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, bottom: insets.bottom + 80 }]}
        onPress={() => router.push("/add-transaction")}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={28} color="#FFF" />
      </TouchableOpacity>

      {/* Tutorial Modal */}
      <Modal visible={showTutorial} transparent animationType="fade">
        <View style={styles.tutorialOverlay}>
          <View style={[styles.tutorialCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.tutorialHeaderText, { color: colors.primary }]}>
              Learn the basics
            </Text>
            <View style={[styles.tutorialIconWrap, { backgroundColor: colors.accent }]}>
              <Feather name={TUTORIAL_STEPS[tutorialStep].icon} size={40} color={colors.primary} />
            </View>
            <Text style={[styles.tutorialTitle, { color: colors.foreground }]}>
              {TUTORIAL_STEPS[tutorialStep].title}
            </Text>
            <Text style={[styles.tutorialBody, { color: colors.mutedForeground }]}>
              {TUTORIAL_STEPS[tutorialStep].body}
            </Text>
            <View style={styles.tutorialDots}>
              {TUTORIAL_STEPS.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    {
                      backgroundColor: i === tutorialStep ? colors.primary : colors.border,
                      width: i === tutorialStep ? 20 : 8,
                    },
                  ]}
                />
              ))}
            </View>
            <View style={styles.tutorialBtns}>
              <TouchableOpacity onPress={closeTutorial} style={styles.skipTutorial}>
                <Text style={[styles.skipTutorialText, { color: colors.mutedForeground }]}>SKIP</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.okBtn, { backgroundColor: colors.primary }]}
                onPress={nextTutorial}
                activeOpacity={0.85}
              >
                <Text style={styles.okBtnText}>
                  {tutorialStep < TUTORIAL_STEPS.length - 1 ? "OK" : "Done"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Settings/Hamburger Modal */}
      <Modal visible={showSettings} transparent animationType="slide" onRequestClose={() => setShowSettings(false)}>
        <TouchableOpacity
          style={styles.settingsOverlay}
          activeOpacity={1}
          onPress={() => setShowSettings(false)}
        >
          <View style={[styles.settingsSheet, { backgroundColor: colors.card }]}>
            <Text style={[styles.settingsTitle, { color: colors.foreground }]}>Settings</Text>
            <TouchableOpacity
              style={[styles.settingsRow, { borderBottomColor: colors.border }]}
              onPress={() => { setShowSettings(false); router.push("/settings-screen"); }}
            >
              <Feather name="settings" size={20} color={colors.primary} />
              <Text style={[styles.settingsRowText, { color: colors.foreground }]}>Preferences</Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.settingsRow, { borderBottomColor: colors.border }]}
              onPress={() => { setShowSettings(false); setShowTutorial(true); setTutorialStep(0); }}
            >
              <Feather name="help-circle" size={20} color={colors.primary} />
              <Text style={[styles.settingsRowText, { color: colors.foreground }]}>View Tutorial</Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  logoText: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    fontStyle: "italic",
    letterSpacing: -0.5,
  },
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
  listContent: { paddingHorizontal: 16, paddingTop: 4 },
  dateGroup: { marginBottom: 4 },
  dateHeader: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 6, marginTop: 8 },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 6,
    gap: 12,
  },
  catIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  txInfo: { flex: 1 },
  txCat: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  txAccRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  txAcc: { fontSize: 11, fontFamily: "Inter_400Regular" },
  txDesc: { fontSize: 11, fontFamily: "Inter_400Regular", flex: 1 },
  txAmount: { fontSize: 15, fontFamily: "Inter_700Bold" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  emptySub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  fab: {
    position: "absolute",
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#2D6A4F",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 12,
  },
  tutorialOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  tutorialCard: {
    width: "100%",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 14,
  },
  tutorialHeaderText: { fontSize: 13, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  tutorialIconWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 4,
  },
  tutorialTitle: { fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center" },
  tutorialBody: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 21,
  },
  tutorialDots: { flexDirection: "row", gap: 6, marginTop: 4 },
  dot: { height: 8, borderRadius: 4 },
  tutorialBtns: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
    marginTop: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  skipTutorial: { padding: 8 },
  skipTutorialText: { fontSize: 13, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  okBtn: {
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 12,
  },
  okBtnText: { color: "#FFF", fontSize: 15, fontFamily: "Inter_700Bold" },
  settingsOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  settingsSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    gap: 4,
  },
  settingsTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 16 },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  settingsRowText: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
});
