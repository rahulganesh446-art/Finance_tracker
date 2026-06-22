import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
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

import { CURRENCIES } from "@/constants/categories";
import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, transactions, budgets, categories, clearAllData } = useFinance();
  const [showCurrency, setShowCurrency] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [cleared, setCleared] = useState(false);

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  const handleConfirmClear = async () => {
    setClearing(true);
    await clearAllData();
    setClearing(false);
    setCleared(true);
    setTimeout(() => {
      setCleared(false);
      setShowClearConfirm(false);
    }, 1500);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>

        {/* Profile / Stats Card */}
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.profileCard}
        >
          <View style={styles.avatarLg}>
            <Feather name="user" size={28} color="#7C3AED" />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>Personal Finance</Text>
            <Text style={styles.profileSub}>{settings.currency} · {settings.currencySymbol}</Text>
          </View>
          <View style={styles.profileStats}>
            <View style={styles.pStat}>
              <Text style={styles.pStatVal}>{transactions.length}</Text>
              <Text style={styles.pStatLabel}>Transactions</Text>
            </View>
            <View style={styles.pStatDivider} />
            <View style={styles.pStat}>
              <Text style={styles.pStatVal}>{budgets.length}</Text>
              <Text style={styles.pStatLabel}>Budgets</Text>
            </View>
            <View style={styles.pStatDivider} />
            <View style={styles.pStat}>
              <Text style={styles.pStatVal}>{categories.length}</Text>
              <Text style={styles.pStatLabel}>Categories</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Preferences */}
        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>PREFERENCES</Text>
        <View style={[styles.group, { backgroundColor: colors.card }]}>
          <TouchableOpacity style={styles.row} onPress={() => setShowCurrency(true)} activeOpacity={0.7}>
            <View style={[styles.rowIcon, { backgroundColor: "#EDE9FE" }]}>
              <Feather name="dollar-sign" size={15} color="#7C3AED" />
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

        {/* About */}
        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>ABOUT</Text>
        <View style={[styles.group, { backgroundColor: colors.card }]}>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: "#EDE9FE" }]}>
              <Feather name="info" size={15} color="#7C3AED" />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>Version</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>1.0.0</Text>
            </View>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: "#EDE9FE" }]}>
              <Feather name="database" size={15} color="#7C3AED" />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>Storage</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>Local device only</Text>
            </View>
          </View>
        </View>

        {/* Danger */}
        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>DANGER ZONE</Text>
        <View style={[styles.group, { backgroundColor: colors.card }]}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => setShowClearConfirm(true)}
            activeOpacity={0.7}
          >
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

      {/* ── Clear All Data confirmation modal ── */}
      <Modal
        visible={showClearConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => !clearing && setShowClearConfirm(false)}
      >
        <View style={styles.overlay}>
          <View style={[styles.confirmCard, { backgroundColor: colors.card }]}>
            {cleared ? (
              <View style={styles.clearedState}>
                <View style={[styles.clearedIcon, { backgroundColor: "#D1FAE5" }]}>
                  <Feather name="check" size={28} color="#10B981" />
                </View>
                <Text style={[styles.clearedText, { color: colors.foreground }]}>
                  All data cleared!
                </Text>
              </View>
            ) : (
              <>
                <View style={[styles.confirmIconWrap, { backgroundColor: "#FFE4E6" }]}>
                  <Feather name="trash-2" size={26} color={colors.expense} />
                </View>
                <Text style={[styles.confirmTitle, { color: colors.foreground }]}>
                  Clear All Data?
                </Text>
                <Text style={[styles.confirmBody, { color: colors.mutedForeground }]}>
                  This will permanently delete all{"\n"}
                  <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
                    {transactions.length} transaction{transactions.length !== 1 ? "s" : ""}
                    {budgets.length > 0 ? ` and ${budgets.length} budget${budgets.length !== 1 ? "s" : ""}` : ""}
                  </Text>
                  {"\n"}and reset all settings. This cannot{"\n"}be undone.
                </Text>

                <View style={styles.confirmBtns}>
                  <TouchableOpacity
                    style={[styles.cancelBtn, { borderColor: colors.border }]}
                    onPress={() => setShowClearConfirm(false)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.cancelText, { color: colors.foreground }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.deleteBtn, { backgroundColor: colors.expense, opacity: clearing ? 0.7 : 1 }]}
                    onPress={handleConfirmClear}
                    disabled={clearing}
                    activeOpacity={0.85}
                  >
                    <Feather name="trash-2" size={14} color="#FFF" />
                    <Text style={styles.deleteText}>
                      {clearing ? "Clearing…" : "Yes, Clear All"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ── Currency picker modal ── */}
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
                    backgroundColor: settings.currency === cur.code ? colors.accent : colors.card,
                    borderWidth: settings.currency === cur.code ? 1.5 : 0,
                    borderColor: colors.primary,
                  },
                ]}
                onPress={() => {
                  updateSettings({ currency: cur.code, currencySymbol: cur.symbol });
                  setShowCurrency(false);
                }}
                activeOpacity={0.75}
              >
                <Text style={[styles.currencySymbol, { color: colors.primary }]}>{cur.symbol}</Text>
                <View style={styles.currencyText}>
                  <Text style={[styles.currencyCode, { color: colors.foreground }]}>{cur.code}</Text>
                  <Text style={[styles.currencyName, { color: colors.mutedForeground }]}>{cur.name}</Text>
                </View>
                {settings.currency === cur.code ? (
                  <Feather name="check-circle" size={18} color={colors.primary} />
                ) : null}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 0 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 16 },

  profileCard: { borderRadius: 20, padding: 20, gap: 12, marginBottom: 24 },
  avatarLg: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center", justifyContent: "center",
  },
  profileInfo: { gap: 3 },
  profileName: { color: "#FFF", fontSize: 16, fontFamily: "Inter_700Bold" },
  profileSub: { color: "rgba(255,255,255,0.7)", fontSize: 13, fontFamily: "Inter_400Regular" },
  profileStats: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 12,
    padding: 12,
  },
  pStat: { flex: 1, alignItems: "center", gap: 2 },
  pStatVal: { color: "#FFF", fontSize: 20, fontFamily: "Inter_700Bold" },
  pStatLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "Inter_400Regular" },
  pStatDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.2)", marginVertical: 4 },

  groupLabel: {
    fontSize: 11, fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8, marginBottom: 8, marginTop: 4,
  },
  group: {
    borderRadius: 16, overflow: "hidden", marginBottom: 20,
    shadowColor: "#7C3AED", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  row: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  rowContent: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  rowValue: { fontSize: 12, fontFamily: "Inter_400Regular" },
  separator: { height: 1, marginLeft: 58 },

  /* Overlay / confirmation */
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,9,32,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  confirmCard: {
    width: "100%",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 20,
  },
  confirmIconWrap: {
    width: 64, height: 64, borderRadius: 20,
    alignItems: "center", justifyContent: "center",
    marginBottom: 4,
  },
  confirmTitle: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  confirmBody: {
    fontSize: 14, fontFamily: "Inter_400Regular",
    textAlign: "center", lineHeight: 22,
  },
  confirmBtns: { flexDirection: "row", gap: 10, width: "100%", marginTop: 8 },
  cancelBtn: {
    flex: 1, paddingVertical: 13, borderRadius: 14,
    borderWidth: 1.5, alignItems: "center", justifyContent: "center",
  },
  cancelText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  deleteBtn: {
    flex: 1, paddingVertical: 13, borderRadius: 14,
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
  },
  deleteText: { color: "#FFF", fontSize: 15, fontFamily: "Inter_600SemiBold" },

  clearedState: { alignItems: "center", gap: 16, paddingVertical: 16 },
  clearedIcon: {
    width: 64, height: 64, borderRadius: 32,
    alignItems: "center", justifyContent: "center",
  },
  clearedText: { fontSize: 17, fontFamily: "Inter_600SemiBold" },

  /* Currency modal */
  modalScreen: { flex: 1 },
  modalHeader: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    padding: 16, paddingTop: 20, borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  currencyList: { padding: 16, gap: 8 },
  currencyItem: {
    flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14,
    shadowColor: "#7C3AED", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  currencySymbol: { fontSize: 22, fontFamily: "Inter_700Bold", width: 32, textAlign: "center" },
  currencyText: { flex: 1, gap: 2 },
  currencyCode: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  currencyName: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
