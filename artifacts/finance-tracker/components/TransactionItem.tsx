import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ALL_DEFAULT_CATEGORIES } from "@/constants/categories";
import { Transaction, useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const txDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = today.getTime() - txDay.getTime();
  if (diff === 0) return "Today";
  if (diff === 86400000) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function TransactionItem({ transaction, onPress }: TransactionItemProps) {
  const colors = useColors();
  const { formatAmount, deleteTransaction, categories, accounts } = useFinance();

  const cat = [...categories, ...ALL_DEFAULT_CATEGORIES].find(
    (c) => c.name === transaction.category
  );
  const iconName = cat?.icon ?? "circle";
  const iconColor = cat?.color ?? "#8D96A0";
  const isExpense = transaction.type === "expense";

  const accountName = accounts.find((a) => a.id === transaction.accountId)?.name ?? "";

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    Alert.alert("Delete Transaction", "Are you sure you want to delete this transaction?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteTransaction(transaction.id) },
    ]);
  };

  return (
    <View style={[styles.row, { backgroundColor: colors.card }]}>
      <TouchableOpacity style={styles.mainArea} onPress={onPress} activeOpacity={0.75}>
        <View style={[styles.iconWrap, { backgroundColor: iconColor + "18" }]}>
          <Feather name={iconName as any} size={18} color={iconColor} />
        </View>
        <View style={styles.info}>
          <Text style={[styles.category, { color: colors.foreground }]} numberOfLines={1}>
            {transaction.category}
          </Text>
          <View style={styles.tagRow}>
            {transaction.description ? (
              <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.tagText, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {transaction.description}
                </Text>
              </View>
            ) : null}
            {accountName ? (
              <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.tagText, { color: colors.mutedForeground }]}>
                  {accountName}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        <View style={styles.right}>
          <Text style={[styles.amount, { color: isExpense ? colors.expense : colors.income }]}>
            {isExpense ? "−" : "+"}{formatAmount(transaction.amount)}
          </Text>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>
            {formatDate(transaction.date)}
          </Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.deleteBtn, { borderLeftColor: colors.border }]}
        onPress={handleDelete}
        activeOpacity={0.7}
      >
        <Feather name="trash-2" size={14} color={colors.expense} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    marginBottom: 10,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  mainArea: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, gap: 4 },
  category: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  tagRow: { flexDirection: "row", gap: 4, flexWrap: "wrap" },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagText: { fontSize: 10, fontFamily: "Inter_400Regular" },
  right: { alignItems: "flex-end", gap: 3 },
  amount: { fontSize: 14, fontFamily: "Inter_700Bold" },
  date: { fontSize: 11, fontFamily: "Inter_400Regular" },
  deleteBtn: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 1,
  },
});
