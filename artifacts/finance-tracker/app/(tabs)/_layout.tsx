import { Feather } from "@expo/vector-icons";
import { router, Tabs, useSegments } from "expo-router";
import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

type TabRoute = {
  key: string;
  name: string;
};

function CustomTabBar({
  state,
  navigation,
}: {
  state: { routes: TabRoute[]; index: number };
  navigation: any;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const tabs = [
    { name: "index", label: "Home", icon: "home" },
    { name: "transactions", label: "Report", icon: "bar-chart-2" },
    { name: "add", label: "", icon: "plus" },
    { name: "budgets", label: "Plan", icon: "target" },
    { name: "settings", label: "Settings", icon: "settings" },
  ];

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: insets.bottom || 8,
        },
      ]}
    >
      {tabs.map((tab, i) => {
        const route = state.routes.find((r: TabRoute) => r.name === tab.name);
        const isActive = route
          ? state.routes.indexOf(route) === state.index
          : false;

        if (tab.name === "add") {
          return (
            <View key="add" style={styles.fabWrapper}>
              <TouchableOpacity
                style={[styles.fab, { backgroundColor: colors.primary }]}
                onPress={() => router.push("/add-transaction")}
                activeOpacity={0.85}
              >
                <Feather name="plus" size={26} color="#FFF" />
              </TouchableOpacity>
            </View>
          );
        }

        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tabItem}
            onPress={() => {
              if (!route) return;
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!event.defaultPrevented) {
                navigation.navigate(tab.name);
              }
            }}
            activeOpacity={0.7}
          >
            <Feather
              name={tab.icon as any}
              size={20}
              color={isActive ? colors.primary : colors.mutedForeground}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: isActive ? colors.primary : colors.mutedForeground },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...(props as any)} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="transactions" />
      <Tabs.Screen name="add" />
      <Tabs.Screen name="budgets" />
      <Tabs.Screen name="settings" />
      <Tabs.Screen name="reports" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingTop: 10,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 16,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  tabLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
  },
  fabWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -24,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
  },
});
