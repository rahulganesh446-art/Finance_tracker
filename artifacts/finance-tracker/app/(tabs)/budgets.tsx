import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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

export default function BudgetsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { budgets, categories, formatAmount, getBudgetSpent, addBudget, updateBudget, deleteBudget, getMonthTransactions } = useFinance();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [showSetBudget, setShowSetBudget] = useState(false);
  const [editingBudget, setEditingBudget] = useState<string | null>(null);
  const [budgetCategory, setBudgetCategory] = useState("");
  const [budgetAmount, setBudgetAmount] = useState("");

  function prevMonth() {
    if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y - 1); }
    else setSelectedMonth(m => m - 1);
  }
  function nextMonth() {
    if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1); }
    else setSelectedMonth(m => m + 1);
  }

  const monthBudgets = useMemo(
    () => budgets.filter((b) => b.month === selectedMonth + 1 && b.year === selectedYear),
    [budgets, selectedMonth, selectedYear]
  );

  const budgetedCategoryNames = new Set(monthBudgets.map((b) => b.categoryName));
  const expenseCategories = categories.filter((c) => c.type === "expense");
  const notBudgetedCats = expenseCategories.filter((c) => !budgetedCategoryNames.has(c.name));

  const totalBudget = monthBudgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = monthBudgets.reduce((s, b) => s + getBudgetSpent(b), 0);

  async function handleSaveBudget() {
    const amt = parseFloat(budgetAmount);
    if (!budgetCategory || !amt || amt <= 0) return;
    if (editingBudget) {
      await updateBudget(editingBudget, { amount: amt });
    } else {
      await addBudget({
        categoryName: budgetCategory,
        amount: amt,
        period: "monthly",
        month: selectedMonth + 1,
        year: selectedYear,
      });
    }
    setShowSetBudget(false);
    setBudgetCategory("");
    setBudgetAmount("");
    setEditingBudget(null);
  }

  async function copyFromPastMonth() {
    const prevM = selectedMonth === 0 ? 12 : selectedMonth;
    const prevY = selectedMonth === 0 ? selectedYear - 1 : selectedYear;
    const prevBudgets = budgets.filter((b) => b.month === prevM && b.year === prevY);
    for (const b of prevBudgets) {
      if (!budgetedCategoryNames.has(b.categoryName)) {
        await addBudget({
          categoryName: b.categoryName,
          amount: b.amount,
          period: "monthly",
          month: selectedMonth + 1,
          year: selectedYear,
        });
      }
    }
  }

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, backgroundColor: colors.background }]}>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>Budgets</Text>
        <TouchableOpacity
          onPress={copyFromPastMonth}
          style={[styles.copyBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
        >
          <Feather name="copy" size={14} color={colors.primary} />
          <Text style={[styles.copyBtnText, { color: colors.primary }]}>Copy past month</Text>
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

      {/* Total header */}
      <View style={[styles.totalRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.totalItem}>
          <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>TOTAL BUDGET</Text>
          <Text style={[styles.totalAmount, { color: colors.foreground }]}>{formatAmount(totalBudget)}</Text>
        </View>
        <View style={[styles.totalDivider, { backgroundColor: colors.border }]} />
        <View style={styles.totalItem}>
          <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>TOTAL SPENT</Text>
          <Text style={[styles.totalAmount, { color: colors.expense }]}>{formatAmount(totalSpent)}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
      >
        {/* Budgeted categories */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Budgeted categories: {MONTHS[selectedMonth]}
        </Text>

        {monthBudgets.length === 0 ? (
          <View style={[styles.emptyBudget, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No budgets set for this month
            </Text>
          </View>
        ) : (
          monthBudgets.map((budget) => {
            const spent = getBudgetSpent(budget);
            const pct = budget.amount > 0 ? Math.min(spent / budget.amount, 1) : 0;
            const catDef = categories.find((c) => c.name === budget.categoryName);
            const over = spent >= budget.amount;
            return (
              <View key={budget.id} style={[styles.budgetCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.budgetTop}>
                  <View style={[styles.budgetIcon, { backgroundColor: (catDef?.color ?? "#9CA3AF") + "22" }]}>
                    <Feather name={(catDef?.icon ?? "circle") as any} size={18} color={catDef?.color ?? "#9CA3AF"} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.budgetCat, { color: colors.foreground }]}>{budget.categoryName}</Text>
                    <Text style={[styles.budgetAmounts, { color: colors.mutedForeground }]}>
                      {formatAmount(spent)} / {formatAmount(budget.amount)}
                    </Text>
                  </View>
                  <View style={styles.budgetActions}>
                    <TouchableOpacity
                      onPress={() => {
                        setEditingBudget(budget.id);
                        setBudgetCategory(budget.categoryName);
                        setBudgetAmount(String(budget.amount));
                        setShowSetBudget(true);
                      }}
                      hitSlop={8}
                    >
                      <Feather name="edit-2" size={14} color={colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deleteBudget(budget.id)} hitSlop={8}>
                      <Feather name="trash-2" size={14} color={colors.expense} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${pct * 100}%`,
                        backgroundColor: over ? colors.expense : pct > 0.8 ? "#F59E0B" : colors.primary,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.budgetPct, { color: over ? colors.expense : colors.mutedForeground }]}>
                  {Math.round(pct * 100)}% used{over ? " · Over budget!" : ""}
                </Text>
              </View>
            );
          })
        )}

        {/* Not budgeted */}
        {notBudgetedCats.length > 0 ? (
          <>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 8 }]}>
              Not budgeted this month
            </Text>
            {notBudgetedCats.map((cat) => {
              const monthTxs = getMonthTransactions(selectedYear, selectedMonth + 1);
              const spent = monthTxs
                .filter((t) => t.type === "expense" && t.category === cat.name)
                .reduce((s, t) => s + t.amount, 0);
              return (
                <View key={cat.id} style={[styles.notBudgetedRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.budgetIcon, { backgroundColor: cat.color + "22" }]}>
                    <Feather name={cat.icon as any} size={18} color={cat.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.budgetCat, { color: colors.foreground }]}>{cat.name}</Text>
                    {spent > 0 && (
                      <Text style={[styles.budgetAmounts, { color: colors.expense }]}>
                        Spent: {formatAmount(spent)}
                      </Text>
                    )}
                  </View>
                  <TouchableOpacity
                    style={[styles.setBudgetBtn, { borderColor: colors.primary }]}
                    onPress={() => {
                      setBudgetCategory(cat.name);
                      setBudgetAmount("");
                      setEditingBudget(null);
                      setShowSetBudget(true);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.setBudgetText, { color: colors.primary }]}>SET BUDGET</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </>
        ) : null}
      </ScrollView>

      {/* Set Budget Modal */}
      <Modal visible={showSetBudget} transparent animationType="fade" onRequestClose={() => setShowSetBudget(false)}>
        <View style={styles.overlay}>
          <View style={[styles.budgetModal, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              {editingBudget ? "Edit Budget" : "Set Budget"}
            </Text>
            <Text style={[styles.modalCat, { color: colors.primary }]}>{budgetCategory}</Text>
            <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>Budget Amount</Text>
            <TextInput
              style={[styles.amtInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={budgetAmount}
              onChangeText={setBudgetAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.mutedForeground}
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalCancelBtn, { borderColor: colors.border }]}
                onPress={() => { setShowSetBudget(false); setBudgetCategory(""); setBudgetAmount(""); setEditingBudget(null); }}
              >
                <Text style={[styles.modalCancelText, { color: colors.foreground }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSaveBtn, { backgroundColor: colors.primary }]}
                onPress={handleSaveBudget}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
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
    paddingBottom: 8,
  },
  screenTitle: { fontSize: 24, fontFamily: "Inter_700Bold" },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  copyBtnText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    gap: 16,
  },
  monthArrow: { padding: 4 },
  monthText: { fontSize: 16, fontFamily: "Inter_600SemiBold", minWidth: 140, textAlign: "center" },
  totalRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 12,
  },
  totalItem: { flex: 1, alignItems: "center", paddingVertical: 14, gap: 4 },
  totalDivider: { width: 1, marginVertical: 10 },
  totalLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  totalAmount: { fontSize: 14, fontFamily: "Inter_700Bold" },
  content: { paddingHorizontal: 16, gap: 8 },
  sectionTitle: { fontSize: 14, fontFamily: "Inter_700Bold", marginTop: 4, marginBottom: 4 },
  emptyBudget: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  budgetCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  budgetTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  budgetIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  budgetCat: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  budgetAmounts: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  budgetActions: { flexDirection: "row", gap: 14 },
  barTrack: { height: 8, borderRadius: 4, overflow: "hidden" },
  barFill: { height: 8, borderRadius: 4 },
  budgetPct: { fontSize: 11, fontFamily: "Inter_500Medium" },
  notBudgetedRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  setBudgetBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  setBudgetText: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  budgetModal: {
    width: "100%",
    borderRadius: 20,
    padding: 24,
    gap: 12,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalCat: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  inputLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  amtInput: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  modalBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  modalCancelBtn: { flex: 1, padding: 13, borderRadius: 12, borderWidth: 1.5, alignItems: "center" },
  modalCancelText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  modalSaveBtn: { flex: 1, padding: 13, borderRadius: 12, alignItems: "center" },
  modalSaveText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#FFF" },
});
