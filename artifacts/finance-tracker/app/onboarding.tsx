import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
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

type Step = "currency" | "crash" | "reminder";

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useFinance();
  const [step, setStep] = useState<Step>("currency");
  const [selectedCurrency, setSelectedCurrency] = useState(settings.currency);
  const [crashEnabled, setCrashEnabled] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(false);

  const topPad = Platform.OS === "web" ? 24 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const selectedCur = CURRENCIES.find((c) => c.code === selectedCurrency) ?? CURRENCIES[0];

  async function handleDone() {
    await updateSettings({
      currency: selectedCurrency,
      currencySymbol: selectedCur.symbol,
      crashReportsEnabled: crashEnabled,
      remindersEnabled: reminderEnabled,
      onboardingComplete: true,
    });
    router.replace("/(tabs)");
  }

  if (step === "currency") {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPad + 24 }]}>
          <Text style={[styles.logoText, { color: colors.primary }]}>MyMoney</Text>
          <Text style={[styles.stepTitle, { color: colors.foreground }]}>Select Currency</Text>
          <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
            Choose your preferred currency for tracking
          </Text>
        </View>
        <FlatList
          data={CURRENCIES}
          keyExtractor={(c) => c.code}
          contentContainerStyle={[styles.listContent, { paddingBottom: botPad + 100 }]}
          renderItem={({ item }) => {
            const selected = item.code === selectedCurrency;
            return (
              <TouchableOpacity
                style={[
                  styles.currencyRow,
                  {
                    backgroundColor: selected ? colors.primary : colors.card,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedCurrency(item.code)}
                activeOpacity={0.75}
              >
                <Text style={[styles.currencySymbol, { color: selected ? "#FFF" : colors.primary }]}>
                  {item.symbol}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.currencyCode, { color: selected ? "#FFF" : colors.foreground }]}>
                    {item.code}
                  </Text>
                  <Text style={[styles.currencyName, { color: selected ? "rgba(255,255,255,0.7)" : colors.mutedForeground }]}>
                    {item.name}
                  </Text>
                </View>
                {selected && <Feather name="check-circle" size={20} color="#FFF" />}
              </TouchableOpacity>
            );
          }}
        />
        <View style={[styles.footer, { paddingBottom: botPad + 16 }]}>
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: colors.primary }]}
            onPress={() => setStep("crash")}
            activeOpacity={0.85}
          >
            <Text style={styles.nextBtnText}>Next</Text>
            <Feather name="arrow-right" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (step === "crash") {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <View style={[styles.centerContent, { paddingTop: topPad + 40 }]}>
          <Text style={[styles.logoText, { color: colors.primary }]}>MyMoney</Text>
          <View style={[styles.iconCircle, { backgroundColor: colors.accent }]}>
            <Feather name="alert-circle" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.stepTitle, { color: colors.foreground }]}>Crash Reports</Text>
          <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
            Help us improve by sending anonymous crash reports. No personal data is collected.
          </Text>
          <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleLabel, { color: colors.foreground }]}>
                Enable Crash Reports
              </Text>
              <Text style={[styles.toggleSub, { color: colors.mutedForeground }]}>
                Anonymous data only
              </Text>
            </View>
            <Switch
              value={crashEnabled}
              onValueChange={setCrashEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFF"
            />
          </View>
        </View>
        <View style={[styles.footer, { paddingBottom: botPad + 16 }]}>
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: colors.primary }]}
            onPress={() => setStep("reminder")}
            activeOpacity={0.85}
          >
            <Text style={styles.nextBtnText}>Next</Text>
            <Feather name="arrow-right" size={18} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.skipBtn} onPress={() => setStep("reminder")}>
            <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.centerContent, { paddingTop: topPad + 40 }]}>
        <Text style={[styles.logoText, { color: colors.primary }]}>MyMoney</Text>
        <View style={[styles.iconCircle, { backgroundColor: colors.accent }]}>
          <Feather name="bell" size={48} color={colors.primary} />
        </View>
        <Text style={[styles.stepTitle, { color: colors.foreground }]}>Daily Reminders</Text>
        <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
          Get a daily reminder to log your expenses and stay on top of your finances.
        </Text>
        <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.toggleLabel, { color: colors.foreground }]}>
              Enable Daily Reminder
            </Text>
            <Text style={[styles.toggleSub, { color: colors.mutedForeground }]}>
              Sent at 9:00 PM each day
            </Text>
          </View>
          <Switch
            value={reminderEnabled}
            onValueChange={setReminderEnabled}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFF"
          />
        </View>
      </View>
      <View style={[styles.footer, { paddingBottom: botPad + 16 }]}>
        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: colors.primary }]}
          onPress={handleDone}
          activeOpacity={0.85}
        >
          <Text style={styles.nextBtnText}>Get Started</Text>
          <Feather name="check" size={18} color="#FFF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.skipBtn} onPress={handleDone}>
          <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 16, alignItems: "center" },
  centerContent: { flex: 1, paddingHorizontal: 24, alignItems: "center", gap: 20 },
  logoText: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    fontStyle: "italic",
    marginBottom: 8,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 16,
  },
  stepTitle: { fontSize: 24, fontFamily: "Inter_700Bold", textAlign: "center" },
  stepSub: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  listContent: { paddingHorizontal: 16, paddingTop: 8, gap: 8 },
  currencyRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 12,
  },
  currencySymbol: { fontSize: 22, fontFamily: "Inter_700Bold", width: 36, textAlign: "center" },
  currencyCode: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  currencyName: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    width: "100%",
    gap: 16,
  },
  toggleLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  toggleSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  footer: { paddingHorizontal: 24, gap: 12, paddingTop: 16 },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
  },
  nextBtnText: { color: "#FFF", fontSize: 16, fontFamily: "Inter_700Bold" },
  skipBtn: { alignItems: "center", paddingVertical: 8 },
  skipText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
