import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ALL_DEFAULT_CATEGORIES, PAYMENT_METHODS } from "@/constants/categories";
import { PaymentMethod, TransactionType, useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

function today() {
  return new Date().toISOString().split("T")[0];
}
function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function AddTransactionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { transactions, categories, addTransaction, updateTransaction, formatAmount, settings } = useFinance();

  const existing = id ? transactions.find((t) => t.id === id) : null;
  const isEdit = !!existing;

  const [type, setType] = useState<TransactionType>(existing?.type ?? "expense");
  const [amount, setAmount] = useState(existing ? String(existing.amount) : "");
  const [selectedCategory, setSelectedCategory] = useState(existing?.category ?? "");
  const [date, setDate] = useState(existing?.date ?? today());
  const [time, setTime] = useState(existing?.time ?? nowTime());
  const [description, setDescription] = useState(existing?.description ?? "");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    existing?.paymentMethod ?? "cash"
  );
  const [catTab, setCatTab] = useState<"all" | TransactionType>(type);
  const [showCats, setShowCats] = useState(false);

  useEffect(() => {
    setCatTab(type);
    if (!existing) setSelectedCategory("");
  }, [type]);

  const allCats = [...categories, ...ALL_DEFAULT_CATEGORIES]
    .filter((c, i, arr) => arr.findIndex((x) => x.name === c.name) === i)
    .filter((c) => c.type === catTab || catTab === "all");

  const selectedCatDef = [...categories, ...ALL_DEFAULT_CATEGORIES].find(
    (c) => c.name === selectedCategory
  );

  const handleSave = async () => {
    const num = parseFloat(amount.replace(",", "."));
    if (!num || num <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    if (!selectedCategory) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (isEdit && existing) {
      await updateTransaction(existing.id, {
        amount: num,
        type,
        category: selectedCategory,
        date,
        time,
        description,
        paymentMethod,
      });
    } else {
      await addTransaction({
        amount: num,
        type,
        category: selectedCategory,
        date,
        time,
        description,
        paymentMethod,
      });
    }
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 20 : 8 },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} hitSlop={12}>
          <Feather name="x" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {isEdit ? "Edit Transaction" : "New Transaction"}
        </Text>
        <TouchableOpacity onPress={handleSave} hitSlop={12}>
          <Text style={[styles.saveText, { color: colors.primary }]}>
            {isEdit ? "Update" : "Save"}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Type toggle */}
        <View style={[styles.typeToggle, { backgroundColor: colors.muted }]}>
          {(["expense", "income"] as TransactionType[]).map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.typeBtn,
                {
                  backgroundColor:
                    type === t
                      ? t === "expense"
                        ? colors.expense
                        : colors.income
                      : "transparent",
                },
              ]}
              onPress={() => setType(t)}
            >
              <Text
                style={[
                  styles.typeBtnText,
                  { color: type === t ? "#FFF" : colors.mutedForeground },
                ]}
              >
                {t === "expense" ? "Expense" : "Income"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Amount */}
        <View style={[styles.amountSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Amount</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.currency, { color: colors.mutedForeground }]}>
              {settings.currencySymbol}
            </Text>
            <TextInput
              style={[styles.amountInput, { color: type === "expense" ? colors.expense : colors.income }]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.border}
              autoFocus={!isEdit}
            />
          </View>
        </View>

        {/* Category */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Category</Text>
          <TouchableOpacity
            style={[styles.selector, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => setShowCats(!showCats)}
          >
            {selectedCatDef ? (
              <View style={styles.catPreview}>
                <View
                  style={[
                    styles.catDot,
                    { backgroundColor: selectedCatDef.color + "33" },
                  ]}
                >
                  <Feather
                    name={selectedCatDef.icon as any}
                    size={14}
                    color={selectedCatDef.color}
                  />
                </View>
                <Text style={[styles.selectorText, { color: colors.foreground }]}>
                  {selectedCategory}
                </Text>
              </View>
            ) : (
              <Text style={[styles.selectorText, { color: colors.mutedForeground }]}>
                Select category
              </Text>
            )}
            <Feather
              name={showCats ? "chevron-up" : "chevron-down"}
              size={16}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>

          {showCats ? (
            <View
              style={[
                styles.catDropdown,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.catTabs}>
                {(["all", "expense", "income"] as const).map((tab) => (
                  <TouchableOpacity
                    key={tab}
                    style={[
                      styles.catTab,
                      catTab === tab && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
                    ]}
                    onPress={() => setCatTab(tab)}
                  >
                    <Text
                      style={[
                        styles.catTabText,
                        { color: catTab === tab ? colors.primary : colors.mutedForeground },
                      ]}
                    >
                      {tab === "all" ? "All" : tab === "expense" ? "Expense" : "Income"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.catGrid}>
                {allCats.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.catOption,
                      {
                        backgroundColor:
                          selectedCategory === cat.name ? cat.color + "22" : colors.muted,
                        borderColor:
                          selectedCategory === cat.name ? cat.color : "transparent",
                        borderWidth: 1,
                      },
                    ]}
                    onPress={() => {
                      setSelectedCategory(cat.name);
                      setShowCats(false);
                    }}
                  >
                    <Feather name={cat.icon as any} size={14} color={cat.color} />
                    <Text
                      style={[styles.catOptionText, { color: colors.foreground }]}
                      numberOfLines={1}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : null}
        </View>

        {/* Date & Time */}
        <View style={styles.row2}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Date</Text>
            <TextInput
              style={[
                styles.textInput,
                { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
              ]}
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Time</Text>
            <TextInput
              style={[
                styles.textInput,
                { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
              ]}
              value={time}
              onChangeText={setTime}
              placeholder="HH:MM"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Payment Method</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pmScroll}>
            {PAYMENT_METHODS.map((pm) => (
              <TouchableOpacity
                key={pm.key}
                style={[
                  styles.pmChip,
                  {
                    backgroundColor: paymentMethod === pm.key ? colors.primary : colors.muted,
                    borderColor: paymentMethod === pm.key ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setPaymentMethod(pm.key as PaymentMethod)}
              >
                <Feather
                  name={pm.icon as any}
                  size={12}
                  color={paymentMethod === pm.key ? colors.primaryForeground : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.pmText,
                    { color: paymentMethod === pm.key ? colors.primaryForeground : colors.mutedForeground },
                  ]}
                >
                  {pm.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Note (optional)</Text>
          <TextInput
            style={[
              styles.textInput,
              styles.textArea,
              { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
            ]}
            value={description}
            onChangeText={setDescription}
            placeholder="Add a note..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: type === "expense" ? colors.expense : colors.income }]}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <Feather name={isEdit ? "check" : "plus"} size={18} color="#FFF" />
          <Text style={styles.saveBtnText}>{isEdit ? "Update Transaction" : "Add Transaction"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  saveText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  content: { padding: 16, gap: 16 },
  typeToggle: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  typeBtn: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: "center" },
  typeBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  amountSection: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    gap: 8,
  },
  amountRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  currency: { fontSize: 28, fontFamily: "Inter_400Regular" },
  amountInput: { flex: 1, fontSize: 40, fontFamily: "Inter_700Bold" },
  field: { gap: 8 },
  label: { fontSize: 12, fontFamily: "Inter_500Medium", letterSpacing: 0.3, textTransform: "uppercase" },
  selector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
  },
  catPreview: { flexDirection: "row", alignItems: "center", gap: 10 },
  catDot: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  selectorText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  catDropdown: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  catTabs: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "transparent" },
  catTab: { flex: 1, paddingVertical: 10, alignItems: "center" },
  catTabText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  catGrid: { flexDirection: "row", flexWrap: "wrap", padding: 8, gap: 6 },
  catOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    minWidth: "30%",
  },
  catOptionText: { fontSize: 11, fontFamily: "Inter_500Medium", flex: 1 },
  row2: { flexDirection: "row", gap: 12 },
  textInput: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  textArea: { minHeight: 80, textAlignVertical: "top" },
  pmScroll: { gap: 8 },
  pmChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  pmText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});
