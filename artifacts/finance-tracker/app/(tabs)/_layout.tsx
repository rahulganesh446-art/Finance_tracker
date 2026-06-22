import { Feather } from "@expo/vector-icons";
import { Tabs, router } from "expo-router";
import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

type TabRoute = { key: string; name: string };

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
    { name: "index", label: "Records", icon: "list" },
    { name: "analysis", label: "Analysis", icon: "pie-chart" },
    { name: "budgets", label: "Budgets", icon: "grid" },
    { name: "accounts", label: "Accounts", icon: "credit-card" },
    { name: "categories", label: "Categories", icon: "tag" },
  ];

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: insets.bottom || (Platform.OS === "android" ? 8 : 4),
        },
      ]}
    >
      {tabs.map((tab) => {
        const route = state.routes.find((r) => r.name === tab.name);
        const isActive = route ? state.routes.indexOf(route) === state.index : false;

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
            <View
              style={[
                styles.tabIconWrap,
                isActive && { backgroundColor: colors.primary + "20" },
              ]}
            >
              <Feather
                name={tab.icon as any}
                size={20}
                color={isActive ? colors.primary : colors.mutedForeground}
              />
            </View>
            <Text
              style={[
                styles.tabLabel,
                { color: isActive ? colors.primary : colors.mutedForeground },
              ]}
              numberOfLines={1}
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
      <Tabs.Screen name="analysis" />
      <Tabs.Screen name="budgets" />
      <Tabs.Screen name="accounts" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="transactions" options={{ href: null }} />
      <Tabs.Screen name="reports" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="add" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    gap: 3,
    paddingBottom: 4,
  },
  tabIconWrap: {
    width: 36,
    height: 28,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  tabLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
  },
});
