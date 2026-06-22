import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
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
  const { settings, updateSettings, transactions, categories, clearAllData } = useFinance();
  const [showCurrency, setShowCurrency] = useState(false);

  const topPad = Platform.OS === "web" ? 24 : insets.top;
  const expenseCats = categories.filter((c) => c.type === "expense");
  const incomeCats = categories.filter((c) => c.type === "income");

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all your transactions, budgets, and reset settings. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear Everything",
          style: "destructive",
          onPress: async () => {
            await clearAllData();
            Alert.alert("Done", "All data has been cleared.");
          },
        },
      ]
    );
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
              <Text style={styles.pStatVal}>{expenseCats.length + incomeCats.length}</Text>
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
          <TouchableOpacity style={styles.row} onPress={handleClearData} activeOpacity={0.7}>
            <View style={[styles.rowIcon, { backgroundColor: "#FFE4E6" }]}>
              <Feather name="trash-2" size={15} color={colors.expense} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.expense }]}>Clear All Data</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>Permanently delete everything</Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Currency Modal */}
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
                onPress={() => { updateSettings({ currency: cur.code, currencySymbol: cur.symbol }); setShowCurrency(false); }}
                activeOpacity={0.75}
              >
                <Text style={[styles.currencySymbol, { color: colors.primary }]}>{cur.symbol}</Text>
                <View style={styles.currencyText}>
                  <Text style={[styles.currencyCode, { color: colors.foreground }]}>{cur.code}</Text>
                  <Text style={[styles.currencyName, { color: colors.mutedForeground }]}>{cur.name}</Text>
                </View>
                {settings.currency === cur.code ? <Feather name="check-circle" size={18} color={colors.primary} /> : null}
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
  profileStats: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 12, padding: 12 },
  pStat: { flex: 1, alignItems: "center", gap: 2 },
  pStatVal: { color: "#FFF", fontSize: 20, fontFamily: "Inter_700Bold" },
  pStatLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "Inter_400Regular" },
  pStatDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.2)", marginVertical: 4 },
  groupLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, marginBottom: 8, marginTop: 4 },
  group: {
    borderRadius: 16, overflow: "hidden", marginBottom: 20,
    shadowColor: "#7C3AED", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  row: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  rowContent: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  rowValue: { fontSize: 12, fontFamily: "Inter_400Regular" },
  separator: { height: 1, marginLeft: 58 },
  modalScreen: { flex: 1 },
  modalHeader: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    padding: 16, paddingTop: 20, borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  currencyList: { padding: 16, gap: 8 },
  currencyItem: {
    flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14,
    shadowColor: "#7C3AED", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  currencySymbol: { fontSize: 22, fontFamily: "Inter_700Bold", width: 32, textAlign: "center" },
  currencyText: { flex: 1, gap: 2 },
  currencyCode: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  currencyName: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
