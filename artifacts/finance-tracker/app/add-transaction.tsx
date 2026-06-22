import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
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

import { TransactionType, useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

function today() {
  return new Date().toISOString().split("T")[0];
}
function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

type Operator = "+" | "-" | "×" | "÷" | null;

export default function AddTransactionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const {
    transactions, categories, accounts,
    addTransaction, updateTransaction, deleteTransaction,
    formatAmount, settings, getAccountBalance,
  } = useFinance();

  const existing = id ? transactions.find((t) => t.id === id) : null;
  const isEdit = !!existing;

  const [type, setType] = useState<TransactionType>(existing?.type ?? "expense");
  const [displayValue, setDisplayValue] = useState(existing ? String(existing.amount) : "0");
  const [pendingOp, setPendingOp] = useState<Operator>(null);
  const [prevValue, setPrevValue] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState(existing?.category ?? "");
  const [selectedAccountId, setSelectedAccountId] = useState(
    existing?.accountId ?? (accounts[0]?.id ?? "")
  );
  const [date, setDate] = useState(existing?.date ?? today());
  const [time, setTime] = useState(existing?.time ?? nowTime());
  const [notes, setNotes] = useState(existing?.description ?? "");
  const [showCatPicker, setShowCatPicker] = useState(false);
  const [showAccPicker, setShowAccPicker] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!isEdit) {
      setSelectedCategory("");
      setDisplayValue("0");
    }
  }, [type]);

  const filteredCategories = categories.filter((c) => {
    if (type === "transfer") return false;
    return c.type === (type as "income" | "expense");
  });

  const selectedCatDef = categories.find((c) => c.name === selectedCategory);
  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  function pressDigit(d: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setDisplayValue((prev) => {
      if (d === "." && prev.includes(".")) return prev;
      if (prev === "0" && d !== ".") return d;
      if (prev.length >= 10) return prev;
      return prev + d;
    });
  }

  function pressOperator(op: Operator) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setPrevValue(displayValue);
    setPendingOp(op);
    setDisplayValue("0");
  }

  function pressEquals() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (!pendingOp || prevValue === null) return;
    const a = parseFloat(prevValue);
    const b = parseFloat(displayValue);
    let result = 0;
    switch (pendingOp) {
      case "+": result = a + b; break;
      case "-": result = a - b; break;
      case "×": result = a * b; break;
      case "÷": result = b !== 0 ? a / b : 0; break;
    }
    const str = parseFloat(result.toFixed(2)).toString();
    setDisplayValue(str);
    setPendingOp(null);
    setPrevValue(null);
  }

  function pressBackspace() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setDisplayValue((prev) => (prev.length <= 1 ? "0" : prev.slice(0, -1)));
  }

  async function handleSave() {
    const num = parseFloat(displayValue);
    if (!num || num <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    if (!selectedCategory && type !== "transfer") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const payload = {
      amount: num,
      type,
      category: selectedCategory || "Transfer",
      accountId: selectedAccountId,
      date,
      time,
      description: notes,
    };
    if (isEdit && existing) {
      await updateTransaction(existing.id, { ...payload, updatedAt: new Date().toISOString() });
    } else {
      await addTransaction(payload);
    }
    setSaved(true);
    setTimeout(() => router.back(), 300);
  }

  async function handleDelete() {
    if (existing) await deleteTransaction(existing.id);
    setShowDeleteConfirm(false);
    router.back();
  }

  const typeColor =
    type === "income" ? colors.income : type === "expense" ? colors.expense : colors.primary;

  const KEYPAD: string[][] = [
    ["+", "7", "8", "9"],
    ["-", "4", "5", "6"],
    ["×", "1", "2", "3"],
    ["÷", ".", "0", "="],
  ];

  const topPad = Platform.OS === "web" ? 20 : insets.top;
  const botPad = Platform.OS === "web" ? 20 : insets.bottom;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={12} style={styles.cancelBtn}>
          <Feather name="x" size={18} color={colors.foreground} />
          <Text style={[styles.cancelText, { color: colors.foreground }]}>CANCEL</Text>
        </TouchableOpacity>
        {isEdit && (
          <TouchableOpacity onPress={() => setShowDeleteConfirm(true)} hitSlop={12}>
            <Feather name="trash-2" size={18} color={colors.expense} />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={handleSave} hitSlop={12} style={[styles.saveBtn, { backgroundColor: typeColor }]}>
          <Feather name="check" size={16} color="#FFF" />
          <Text style={styles.saveBtnText}>SAVE</Text>
        </TouchableOpacity>
      </View>

      {/* Type Switcher */}
      <View style={[styles.typeSwitcher, { backgroundColor: colors.muted }]}>
        {(["income", "expense", "transfer"] as TransactionType[]).map((t) => (
          <TouchableOpacity
            key={t}
            style={[
              styles.typeBtn,
              type === t && {
                backgroundColor:
                  t === "income" ? colors.income : t === "expense" ? colors.expense : colors.primary,
              },
            ]}
            onPress={() => setType(t)}
            activeOpacity={0.8}
          >
            {type === t && <Feather name="check" size={11} color="#FFF" />}
            <Text style={[styles.typeBtnText, { color: type === t ? "#FFF" : colors.mutedForeground }]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Account + Category row */}
        <View style={styles.pickerRow}>
          <TouchableOpacity
            style={[styles.pickerBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => setShowAccPicker(true)}
            activeOpacity={0.8}
          >
            <Feather name={selectedAccount?.icon as any ?? "credit-card"} size={16} color={selectedAccount?.color ?? colors.primary} />
            <Text style={[styles.pickerBtnText, { color: colors.foreground }]}>
              {selectedAccount?.name ?? "Account"}
            </Text>
            <Feather name="chevron-down" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pickerBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => setShowCatPicker(true)}
            activeOpacity={0.8}
          >
            {selectedCatDef ? (
              <Feather name={selectedCatDef.icon as any} size={16} color={selectedCatDef.color} />
            ) : (
              <Feather name="tag" size={16} color={colors.mutedForeground} />
            )}
            <Text
              style={[
                styles.pickerBtnText,
                { color: selectedCategory ? colors.foreground : colors.mutedForeground },
              ]}
            >
              {selectedCategory || "Category"}
            </Text>
            <Feather name="chevron-down" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {/* Notes */}
        <TextInput
          style={[styles.notesInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Notes (optional)"
          placeholderTextColor={colors.mutedForeground}
          multiline
          numberOfLines={2}
        />

        {/* Amount Display */}
        <View style={[styles.amountDisplay, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.amountRow}>
            <Text style={[styles.currencySymbol, { color: colors.mutedForeground }]}>
              {settings.currencySymbol}
            </Text>
            <Text
              style={[styles.amountText, { color: typeColor }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {displayValue}
            </Text>
            <TouchableOpacity onPress={pressBackspace} hitSlop={8}>
              <Feather name="delete" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
          {pendingOp && (
            <Text style={[styles.pendingOp, { color: colors.mutedForeground }]}>
              {prevValue} {pendingOp}
            </Text>
          )}
        </View>

        {/* Calculator Keypad */}
        <View style={styles.keypad}>
          {KEYPAD.map((row, ri) => (
            <View key={ri} style={styles.keypadRow}>
              {row.map((key) => {
                const isOp = ["+", "-", "×", "÷"].includes(key);
                const isEq = key === "=";
                const isActive = pendingOp === key;
                return (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.keyBtn,
                      isOp && [styles.opKey, { backgroundColor: isActive ? colors.primary : colors.accent }],
                      isEq && [styles.eqKey, { backgroundColor: typeColor }],
                      !isOp && !isEq && [styles.numKey, { backgroundColor: colors.card, borderColor: colors.border }],
                    ]}
                    onPress={() => {
                      if (isOp) pressOperator(key as Operator);
                      else if (isEq) pressEquals();
                      else pressDigit(key);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.keyText,
                        isOp && { color: isActive ? "#FFF" : colors.primary, fontSize: 22 },
                        isEq && { color: "#FFF", fontSize: 22 },
                        !isOp && !isEq && { color: colors.foreground },
                      ]}
                    >
                      {key}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        {/* Date & Time */}
        <View style={styles.dateTimeRow}>
          <View style={[styles.dateTimeItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="calendar" size={14} color={colors.mutedForeground} />
            <TextInput
              style={[styles.dateTimeInput, { color: colors.foreground }]}
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={[styles.dateTimeItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="clock" size={14} color={colors.mutedForeground} />
            <TextInput
              style={[styles.dateTimeInput, { color: colors.foreground }]}
              value={time}
              onChangeText={setTime}
              placeholder="HH:MM"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
        </View>
      </ScrollView>

      {/* Account Picker Bottom Sheet */}
      <Modal visible={showAccPicker} transparent animationType="slide" onRequestClose={() => setShowAccPicker(false)}>
        <TouchableOpacity style={styles.sheetOverlay} activeOpacity={1} onPress={() => setShowAccPicker(false)}>
          <View style={[styles.sheet, { backgroundColor: colors.card, paddingBottom: botPad + 16 }]}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Select Account</Text>
            {accounts.map((acc) => {
              const bal = getAccountBalance(acc.id);
              return (
                <TouchableOpacity
                  key={acc.id}
                  style={[
                    styles.sheetRow,
                    {
                      backgroundColor: selectedAccountId === acc.id ? acc.color + "22" : colors.background,
                      borderColor: selectedAccountId === acc.id ? acc.color : colors.border,
                      borderWidth: 1,
                    },
                  ]}
                  onPress={() => { setSelectedAccountId(acc.id); setShowAccPicker(false); }}
                  activeOpacity={0.8}
                >
                  <View style={[styles.sheetRowIcon, { backgroundColor: acc.color + "22" }]}>
                    <Feather name={acc.icon as any} size={20} color={acc.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.sheetRowName, { color: colors.foreground }]}>{acc.name}</Text>
                    <Text style={[styles.sheetRowBal, { color: colors.mutedForeground }]}>
                      Balance: {formatAmount(bal)}
                    </Text>
                  </View>
                  {selectedAccountId === acc.id && (
                    <Feather name="check-circle" size={18} color={acc.color} />
                  )}
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              style={[styles.sheetRow, { backgroundColor: colors.background, borderColor: colors.primary, borderWidth: 1.5, borderStyle: "dashed" }]}
              onPress={() => { setShowAccPicker(false); router.push("/(tabs)/accounts"); }}
              activeOpacity={0.8}
            >
              <View style={[styles.sheetRowIcon, { backgroundColor: colors.accent }]}>
                <Feather name="plus" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.sheetRowName, { color: colors.primary }]}>Add New Account</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Category Picker Bottom Sheet */}
      <Modal visible={showCatPicker} transparent animationType="slide" onRequestClose={() => setShowCatPicker(false)}>
        <TouchableOpacity style={styles.sheetOverlay} activeOpacity={1} onPress={() => setShowCatPicker(false)}>
          <View style={[styles.sheet, { backgroundColor: colors.card, paddingBottom: botPad + 16 }]}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Select Category</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.catGrid}>
                {filteredCategories.map((cat) => {
                  const isSelected = selectedCategory === cat.name;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.catGridItem,
                        {
                          backgroundColor: isSelected ? cat.color + "33" : colors.background,
                          borderColor: isSelected ? cat.color : colors.border,
                          borderWidth: 1.5,
                        },
                      ]}
                      onPress={() => { setSelectedCategory(cat.name); setShowCatPicker(false); }}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.catGridIcon, { backgroundColor: cat.color + "22" }]}>
                        <Feather name={cat.icon as any} size={20} color={cat.color} />
                      </View>
                      <Text style={[styles.catGridName, { color: colors.foreground }]} numberOfLines={2}>
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                <TouchableOpacity
                  style={[
                    styles.catGridItem,
                    { backgroundColor: colors.background, borderColor: colors.primary, borderWidth: 1.5, borderStyle: "dashed" },
                  ]}
                  onPress={() => { setShowCatPicker(false); router.push("/(tabs)/categories"); }}
                  activeOpacity={0.8}
                >
                  <View style={[styles.catGridIcon, { backgroundColor: colors.accent }]}>
                    <Feather name="plus" size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.catGridName, { color: colors.primary }]} numberOfLines={2}>
                    Add New
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Delete confirm */}
      <Modal visible={showDeleteConfirm} transparent animationType="fade" onRequestClose={() => setShowDeleteConfirm(false)}>
        <View style={styles.overlay}>
          <View style={[styles.confirmCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.confirmTitle, { color: colors.foreground }]}>Delete Transaction?</Text>
            <Text style={[styles.confirmBody, { color: colors.mutedForeground }]}>
              This action cannot be undone.
            </Text>
            <View style={styles.confirmBtns}>
              <TouchableOpacity
                style={[styles.confirmCancelBtn, { borderColor: colors.border }]}
                onPress={() => setShowDeleteConfirm(false)}
              >
                <Text style={[{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmDeleteBtn, { backgroundColor: colors.expense }]}
                onPress={handleDelete}
                activeOpacity={0.85}
              >
                <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFF" }}>Delete</Text>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  cancelBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  cancelText: { fontSize: 13, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  saveBtnText: { color: "#FFF", fontSize: 13, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  typeSwitcher: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    padding: 4,
    gap: 3,
  },
  typeBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 9, borderRadius: 9 },
  typeBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32, gap: 12 },
  pickerRow: { flexDirection: "row", gap: 10 },
  pickerBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  pickerBtnText: { flex: 1, fontSize: 13, fontFamily: "Inter_600SemiBold" },
  notesInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 60,
    textAlignVertical: "top",
  },
  amountDisplay: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 4,
  },
  amountRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  currencySymbol: { fontSize: 22, fontFamily: "Inter_400Regular" },
  amountText: { flex: 1, fontSize: 40, fontFamily: "Inter_700Bold" },
  pendingOp: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "right" },
  keypad: { gap: 8 },
  keypadRow: { flexDirection: "row", gap: 8 },
  keyBtn: {
    flex: 1,
    height: 58,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  numKey: { borderWidth: 1 },
  opKey: {},
  eqKey: {},
  keyText: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  dateTimeRow: { flexDirection: "row", gap: 10 },
  dateTimeItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  dateTimeInput: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium" },
  sheetOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "70%",
    gap: 12,
  },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 4 },
  sheetTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  sheetRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    gap: 12,
  },
  sheetRowIcon: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  sheetRowName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  sheetRowBal: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, paddingBottom: 8 },
  catGridItem: {
    width: "29%",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    gap: 8,
    minHeight: 80,
    justifyContent: "center",
  },
  catGridIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  catGridName: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  confirmCard: { width: "100%", borderRadius: 20, padding: 24, gap: 12 },
  confirmTitle: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  confirmBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  confirmBtns: { flexDirection: "row", gap: 10, marginTop: 8 },
  confirmCancelBtn: { flex: 1, padding: 13, borderRadius: 12, borderWidth: 1.5, alignItems: "center" },
  confirmDeleteBtn: { flex: 1, padding: 13, borderRadius: 12, alignItems: "center" },
});
