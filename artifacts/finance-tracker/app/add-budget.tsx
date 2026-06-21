import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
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

import { ALL_DEFAULT_CATEGORIES } from "@/constants/categories";
import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

export default function AddBudgetScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { categories, budgets, addBudget, settings } = useFinance();

  const [amount, setAmount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [period, setPeriod] = useState<"monthly" | "weekly">("monthly");
  const [showCats, setShowCats] = useState(false);

  const existingBudgetCats = new Set(budgets.map((b) => b.categoryName));
  const expenseCats = [...categories, ...ALL_DEFAULT_CATEGORIES]
    .filter((c) => c.type === "expense" && !existingBudgetCats.has(c.name))
    .filter((c, i, arr) => arr.findIndex((x) => x.name === c.name) === i);

  const selectedCatDef = [...categories, ...ALL_DEFAULT_CATEGORIES].find(
    (c) => c.name === selectedCategory
  );

  const handleSave = async () => {
    const num = parseFloat(amount.replace(",", "."));
    if (!num || num <= 0 || !selectedCategory) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await addBudget({ categoryName: selectedCategory, amount: num, period });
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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>New Budget</Text>
        <TouchableOpacity onPress={handleSave} hitSlop={12}>
          <Text style={[styles.saveText, { color: colors.primary }]}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Amount */}
        <View
          style={[styles.amountSection, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Budget Amount</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.currency, { color: colors.mutedForeground }]}>
              {settings.currencySymbol}
            </Text>
            <TextInput
              style={[styles.amountInput, { color: colors.foreground }]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.border}
              autoFocus
            />
          </View>
        </View>

        {/* Period */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Period</Text>
          <View style={[styles.periodToggle, { backgroundColor: colors.muted }]}>
            {(["monthly", "weekly"] as const).map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.periodBtn,
                  period === p && { backgroundColor: colors.primary },
                ]}
                onPress={() => setPeriod(p)}
              >
                <Text
                  style={[
                    styles.periodBtnText,
                    { color: period === p ? colors.primaryForeground : colors.mutedForeground },
                  ]}
                >
                  {p === "monthly" ? "Monthly" : "Weekly"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Category */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Category</Text>
          <TouchableOpacity
            style={[
              styles.selector,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() => setShowCats(!showCats)}
          >
            {selectedCatDef ? (
              <View style={styles.catPreview}>
                <View style={[styles.catDot, { backgroundColor: selectedCatDef.color + "33" }]}>
                  <Feather name={selectedCatDef.icon as any} size={14} color={selectedCatDef.color} />
                </View>
                <Text style={[styles.selectorText, { color: colors.foreground }]}>
                  {selectedCategory}
                </Text>
              </View>
            ) : (
              <Text style={[styles.selectorText, { color: colors.mutedForeground }]}>
                Select expense category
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
              style={[styles.catDropdown, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              {expenseCats.length === 0 ? (
                <Text style={[styles.noMoreCats, { color: colors.mutedForeground }]}>
                  All expense categories have budgets
                </Text>
              ) : (
                <View style={styles.catGrid}>
                  {expenseCats.map((cat) => (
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
              )}
            </View>
          ) : null}
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <Feather name="plus" size={18} color={colors.primaryForeground} />
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            Create Budget
          </Text>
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
  amountSection: { borderRadius: 16, padding: 20, borderWidth: 1, gap: 8 },
  amountRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  currency: { fontSize: 28, fontFamily: "Inter_400Regular" },
  amountInput: { flex: 1, fontSize: 40, fontFamily: "Inter_700Bold" },
  field: { gap: 8 },
  label: { fontSize: 12, fontFamily: "Inter_500Medium", letterSpacing: 0.3, textTransform: "uppercase" },
  periodToggle: { flexDirection: "row", borderRadius: 12, padding: 4, gap: 4 },
  periodBtn: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: "center" },
  periodBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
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
  catDropdown: { borderRadius: 12, borderWidth: 1, overflow: "hidden", padding: 8 },
  noMoreCats: { fontSize: 14, fontFamily: "Inter_400Regular", padding: 8, textAlign: "center" },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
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
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
