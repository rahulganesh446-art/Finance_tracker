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

import { Account, useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

const ACCOUNT_ICONS = [
  "credit-card", "dollar-sign", "archive", "briefcase", "home",
  "smartphone", "gift", "pocket", "trending-up", "bar-chart-2",
] as const;

const ACCOUNT_COLORS = [
  "#2D6A4F", "#F59E0B", "#3B82F6", "#EC4899", "#8B5CF6",
  "#EF4444", "#10B981", "#F97316", "#06B6D4", "#64748B",
];

export default function AccountsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { accounts, formatAmount, getAccountBalance, getTotalBalance,
    addAccount, updateAccount, deleteAccount, getMonthTransactions } = useFinance();

  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [formName, setFormName] = useState("");
  const [formIcon, setFormIcon] = useState("credit-card");
  const [formColor, setFormColor] = useState(ACCOUNT_COLORS[0]);
  const [formBalance, setFormBalance] = useState("");
  const [showMenu, setShowMenu] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  const now = new Date();
  const monthTxs = useMemo(
    () => getMonthTransactions(now.getFullYear(), now.getMonth() + 1),
    [getMonthTransactions]
  );

  const totalExpenseSoFar = monthTxs
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);
  const totalIncomeSoFar = monthTxs
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);

  const totalBalance = getTotalBalance();

  function openAddForm() {
    setEditingAccount(null);
    setFormName("");
    setFormIcon("credit-card");
    setFormColor(ACCOUNT_COLORS[0]);
    setFormBalance("");
    setShowForm(true);
  }

  function openEditForm(acc: Account) {
    setEditingAccount(acc);
    setFormName(acc.name);
    setFormIcon(acc.icon);
    setFormColor(acc.color);
    setFormBalance(String(acc.balance));
    setShowForm(true);
    setShowMenu(null);
  }

  async function handleSave() {
    const bal = parseFloat(formBalance || "0");
    if (!formName.trim()) return;
    if (editingAccount) {
      await updateAccount(editingAccount.id, {
        name: formName.trim(),
        icon: formIcon,
        color: formColor,
        balance: bal,
      });
    } else {
      await addAccount({
        name: formName.trim(),
        icon: formIcon,
        color: formColor,
        balance: bal,
      });
    }
    setShowForm(false);
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.topBar, { paddingTop: topPad + 8 }]}>
        <View style={[styles.totalCard, { backgroundColor: colors.primary }]}>
          <Text style={styles.totalLabel}>All Accounts</Text>
          <Text style={styles.totalAmount}>{formatAmount(totalBalance)}</Text>
        </View>
      </View>

      {/* EXPENSE / INCOME SO FAR */}
      <View style={[styles.soFarRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.soFarItem}>
          <Text style={[styles.soFarLabel, { color: colors.mutedForeground }]}>EXPENSE SO FAR</Text>
          <Text style={[styles.soFarAmount, { color: colors.expense }]}>{formatAmount(totalExpenseSoFar)}</Text>
        </View>
        <View style={[styles.soFarDivider, { backgroundColor: colors.border }]} />
        <View style={styles.soFarItem}>
          <Text style={[styles.soFarLabel, { color: colors.mutedForeground }]}>INCOME SO FAR</Text>
          <Text style={[styles.soFarAmount, { color: colors.income }]}>{formatAmount(totalIncomeSoFar)}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
      >
        {accounts.map((acc) => {
          const bal = getAccountBalance(acc.id);
          return (
            <View key={acc.id} style={[styles.accountCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.accIcon, { backgroundColor: acc.color + "22" }]}>
                <Feather name={acc.icon as any} size={22} color={acc.color} />
              </View>
              <View style={styles.accInfo}>
                <Text style={[styles.accName, { color: colors.foreground }]}>{acc.name}</Text>
                <Text style={[styles.accBal, { color: colors.mutedForeground }]}>
                  Balance: {formatAmount(bal)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowMenu(showMenu === acc.id ? null : acc.id)}
                hitSlop={12}
                style={styles.menuBtn}
              >
                <Feather name="more-horizontal" size={20} color={colors.mutedForeground} />
              </TouchableOpacity>
              {showMenu === acc.id && (
                <View style={[styles.menuDropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <TouchableOpacity
                    style={[styles.menuItem, { borderBottomColor: colors.border }]}
                    onPress={() => openEditForm(acc)}
                  >
                    <Feather name="edit-2" size={14} color={colors.primary} />
                    <Text style={[styles.menuItemText, { color: colors.foreground }]}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => { deleteAccount(acc.id); setShowMenu(null); }}
                  >
                    <Feather name="trash-2" size={14} color={colors.expense} />
                    <Text style={[styles.menuItemText, { color: colors.expense }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })}

        <TouchableOpacity
          style={[styles.addAccountBtn, { borderColor: colors.primary }]}
          onPress={openAddForm}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={18} color={colors.primary} />
          <Text style={[styles.addAccountText, { color: colors.primary }]}>ADD NEW ACCOUNT</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Add/Edit Account Modal */}
      <Modal visible={showForm} transparent animationType="slide" onRequestClose={() => setShowForm(false)}>
        <View style={styles.formOverlay}>
          <View style={[styles.formSheet, { backgroundColor: colors.card }]}>
            <View style={styles.formHeader}>
              <Text style={[styles.formTitle, { color: colors.foreground }]}>
                {editingAccount ? "Edit Account" : "New Account"}
              </Text>
              <TouchableOpacity onPress={() => setShowForm(false)}>
                <Feather name="x" size={22} color={colors.foreground} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Account Name</Text>
            <TextInput
              style={[styles.textInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={formName}
              onChangeText={setFormName}
              placeholder="e.g., Card, Savings..."
              placeholderTextColor={colors.mutedForeground}
            />

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Initial Balance</Text>
            <TextInput
              style={[styles.textInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={formBalance}
              onChangeText={setFormBalance}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.mutedForeground}
            />

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Icon</Text>
            <View style={styles.iconGrid}>
              {ACCOUNT_ICONS.map((ic) => (
                <TouchableOpacity
                  key={ic}
                  style={[
                    styles.iconBtn,
                    {
                      backgroundColor: formIcon === ic ? colors.primary : colors.muted,
                      borderColor: formIcon === ic ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setFormIcon(ic)}
                >
                  <Feather name={ic as any} size={18} color={formIcon === ic ? "#FFF" : colors.mutedForeground} />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Color</Text>
            <View style={styles.colorRow}>
              {ACCOUNT_COLORS.map((col) => (
                <TouchableOpacity
                  key={col}
                  style={[styles.colorDot, { backgroundColor: col, borderWidth: formColor === col ? 3 : 0, borderColor: colors.foreground }]}
                  onPress={() => setFormColor(col)}
                />
              ))}
            </View>

            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
              onPress={handleSave}
              activeOpacity={0.85}
            >
              <Text style={styles.saveBtnText}>{editingAccount ? "Save Changes" : "Add Account"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingBottom: 12 },
  totalCard: {
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 4,
  },
  totalLabel: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_500Medium", letterSpacing: 0.5 },
  totalAmount: { color: "#FFF", fontSize: 28, fontFamily: "Inter_700Bold" },
  soFarRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 12,
  },
  soFarItem: { flex: 1, alignItems: "center", paddingVertical: 12, gap: 4 },
  soFarDivider: { width: 1, marginVertical: 10 },
  soFarLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  soFarAmount: { fontSize: 13, fontFamily: "Inter_700Bold" },
  content: { paddingHorizontal: 16, gap: 10 },
  accountCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 14,
    position: "relative",
  },
  accIcon: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  accInfo: { flex: 1 },
  accName: { fontSize: 15, fontFamily: "Inter_700Bold" },
  accBal: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  menuBtn: { padding: 4 },
  menuDropdown: {
    position: "absolute",
    right: 16,
    top: 52,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    zIndex: 10,
    minWidth: 130,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 8,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderBottomWidth: 1,
  },
  menuItemText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  addAccountBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderStyle: "dashed",
    marginTop: 4,
  },
  addAccountText: { fontSize: 13, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  formOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  formSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    gap: 12,
  },
  formHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  formTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5, marginBottom: -4 },
  textInput: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  iconGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  colorRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  colorDot: { width: 30, height: 30, borderRadius: 15 },
  saveBtn: {
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 4,
  },
  saveBtnText: { color: "#FFF", fontSize: 15, fontFamily: "Inter_700Bold" },
});
