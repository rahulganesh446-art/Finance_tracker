import { Feather } from "@expo/vector-icons";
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

  const topInsetPad = Platform.OS === "web" ? 67 : insets.top;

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
        contentContainerStyle={[
          styles.content,
          { paddingTop: topInsetPad + 16, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>

        {/* Stats */}
        <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.foreground }]}>{transactions.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Transactions</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.foreground }]}>{expenseCats.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Expense Cats</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statVal, { color: colors.foreground }]}>{incomeCats.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Income Cats</Text>
          </View>
        </View>

        {/* Currency */}
        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>PREFERENCES</Text>
        <View style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => setShowCurrency(true)}
            activeOpacity={0.7}
          >
            <View style={[styles.rowIcon, { backgroundColor: "#45B7D122" }]}>
              <Feather name="dollar-sign" size={16} color="#45B7D1" />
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

        {/* App info */}
        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>ABOUT</Text>
        <View style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: "#00C89622" }]}>
              <Feather name="info" size={16} color="#00C896" />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>Version</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>1.0.0</Text>
            </View>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: "#00C89622" }]}>
              <Feather name="database" size={16} color="#00C896" />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>Storage</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>Local device only</Text>
            </View>
          </View>
        </View>

        {/* Danger */}
        <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>DANGER ZONE</Text>
        <View style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity style={styles.row} onPress={handleClearData} activeOpacity={0.7}>
            <View style={[styles.rowIcon, { backgroundColor: "#FF575722" }]}>
              <Feather name="trash-2" size={16} color={colors.expense} />
            </View>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, { color: colors.expense }]}>Clear All Data</Text>
              <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>
                Permanently delete all data
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Currency Modal */}
      <Modal visible={showCurrency} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalScreen, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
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
                    backgroundColor:
                      settings.currency === cur.code ? colors.accent : colors.card,
                    borderColor:
                      settings.currency === cur.code ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  updateSettings({ currency: cur.code, currencySymbol: cur.symbol });
                  setShowCurrency(false);
                }}
                activeOpacity={0.75}
              >
                <View style={styles.currencyInfo}>
                  <Text style={[styles.currencySymbol, { color: colors.primary }]}>{cur.symbol}</Text>
                  <View>
                    <Text style={[styles.currencyCode, { color: colors.foreground }]}>{cur.code}</Text>
                    <Text style={[styles.currencyName, { color: colors.mutedForeground }]}>{cur.name}</Text>
                  </View>
                </View>
                {settings.currency === cur.code ? (
                  <Feather name="check" size={18} color={colors.primary} />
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
  title: { fontSize: 28, fontFamily: "Inter_700Bold", marginBottom: 16 },
  statsCard: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
  },
  statItem: { flex: 1, alignItems: "center", gap: 4 },
  statVal: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  statDivider: { width: 1, marginVertical: 4 },
  groupLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, marginBottom: 8 },
  group: { borderRadius: 14, borderWidth: 1, overflow: "hidden", marginBottom: 20 },
  row: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  rowIcon: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center" },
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
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  currencyInfo: { flexDirection: "row", alignItems: "center", gap: 12 },
  currencySymbol: { fontSize: 20, fontFamily: "Inter_700Bold", width: 32, textAlign: "center" },
  currencyCode: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  currencyName: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
