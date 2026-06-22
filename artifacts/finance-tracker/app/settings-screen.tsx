import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { cancelDailyReminder, scheduleDailyReminder } from "@/utils/notifications";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CURRENCIES } from "@/constants/categories";
import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, transactions, budgets, categories, clearAllData } = useFinance();
  const [showCurrency, setShowCurrency] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={12}>
          <Feather name="x" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Preferences</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>CURRENCY</Text>
        <View style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity style={styles.row} onPress={() => setShowCurrency(true)} activeOpacity={0.7}>
            <View style={[styles.rowIcon, { backgroundColor: colors.accent }]}>
              <Feather name="dollar-sign" size={15} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>Currency</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>
                {settings.currency} ({settings.currencySymbol})
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>NOTIFICATIONS</Text>
        <View style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: colors.accent }]}>
              <Feather name="bell" size={15} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>Daily Reminder</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>9:00 PM each day</Text>
            </View>
            <Switch
              value={settings.remindersEnabled}
              onValueChange={async (v) => {
                await updateSettings({ remindersEnabled: v });
                if (v) {
                  await scheduleDailyReminder();
                } else {
                  await cancelDailyReminder();
                }
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFF"
            />
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: colors.accent }]}>
              <Feather name="alert-circle" size={15} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>Crash Reports</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>Anonymous data only</Text>
            </View>
            <Switch
              value={settings.crashReportsEnabled}
              onValueChange={(v) => updateSettings({ crashReportsEnabled: v })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFF"
            />
          </View>
        </View>

        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>ABOUT</Text>
        <View style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: colors.accent }]}>
              <Feather name="info" size={15} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>Version</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>1.0.0</Text>
            </View>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: colors.accent }]}>
              <Feather name="database" size={15} color={colors.primary} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>Data Summary</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>
                {transactions.length} transactions · {categories.length} categories · {budgets.length} budgets
              </Text>
            </View>
          </View>
        </View>

        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>DANGER ZONE</Text>
        <View style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity style={styles.row} onPress={() => setShowClearConfirm(true)} activeOpacity={0.7}>
            <View style={[styles.rowIcon, { backgroundColor: "#FFE4E6" }]}>
              <Feather name="trash-2" size={15} color={colors.expense} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.expense }]}>Clear All Data</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>
                Permanently delete everything
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Currency Picker */}
      <Modal visible={showCurrency} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalScreen, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Select Currency</Text>
            <TouchableOpacity onPress={() => setShowCurrency(false)}>
              <Feather name="x" size={22} color={colors.foreground} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.currencyList}>
            {CURRENCIES.map((cur) => (
              <TouchableOpacity
                key={cur.code}
                style={[
                  styles.currencyItem,
                  {
                    backgroundColor: settings.currency === cur.code ? colors.primary : colors.card,
                    borderColor: settings.currency === cur.code ? colors.primary : colors.border,
                    borderWidth: 1.5,
                  },
                ]}
                onPress={() => {
                  updateSettings({ currency: cur.code, currencySymbol: cur.symbol });
                  setShowCurrency(false);
                }}
                activeOpacity={0.75}
              >
                <Text style={[styles.currencySymbol, { color: settings.currency === cur.code ? "#FFF" : colors.primary }]}>
                  {cur.symbol}
                </Text>
                <View style={styles.currencyText}>
                  <Text style={[styles.currencyCode, { color: settings.currency === cur.code ? "#FFF" : colors.foreground }]}>
                    {cur.code}
                  </Text>
                  <Text style={[styles.currencyName, { color: settings.currency === cur.code ? "rgba(255,255,255,0.7)" : colors.mutedForeground }]}>
                    {cur.name}
                  </Text>
                </View>
                {settings.currency === cur.code && (
                  <Feather name="check-circle" size={18} color="#FFF" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>

      {/* Clear Confirm Modal */}
      <Modal visible={showClearConfirm} transparent animationType="fade" onRequestClose={() => setShowClearConfirm(false)}>
        <View style={styles.overlay}>
          <View style={[styles.confirmCard, { backgroundColor: colors.card }]}>
            <View style={[styles.confirmIconWrap, { backgroundColor: "#FFE4E6" }]}>
              <Feather name="trash-2" size={26} color={colors.expense} />
            </View>
            <Text style={[styles.confirmTitle, { color: colors.foreground }]}>Clear All Data?</Text>
            <Text style={[styles.confirmBody, { color: colors.mutedForeground }]}>
              This will permanently delete all transactions, budgets, and reset settings. This cannot be undone.
            </Text>
            <View style={styles.confirmBtns}>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: colors.border }]}
                onPress={() => setShowClearConfirm(false)}
              >
                <Text style={[styles.cancelText, { color: colors.foreground }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deleteBtn, { backgroundColor: colors.expense }]}
                onPress={async () => {
                  await clearAllData();
                  setShowClearConfirm(false);
                  router.replace("/onboarding");
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.deleteText}>Clear All</Text>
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
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontFamily: "Inter_700Bold" },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 0 },
  groupLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 4,
  },
  group: {
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    marginBottom: 20,
  },
  row: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  rowContent: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  rowValue: { fontSize: 12, fontFamily: "Inter_400Regular" },
  separator: { height: 1, marginLeft: 58 },
  modalScreen: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    paddingTop: 20,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  currencyList: { padding: 16, gap: 8 },
  currencyItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 12,
  },
  currencySymbol: { fontSize: 20, fontFamily: "Inter_700Bold", width: 32, textAlign: "center" },
  currencyText: { flex: 1, gap: 2 },
  currencyCode: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  currencyName: { fontSize: 12, fontFamily: "Inter_400Regular" },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  confirmCard: {
    width: "100%",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 14,
  },
  confirmIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  confirmBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  confirmBtns: { flexDirection: "row", gap: 10, width: "100%", marginTop: 8 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
  },
  cancelText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  deleteBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  deleteText: { color: "#FFF", fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
