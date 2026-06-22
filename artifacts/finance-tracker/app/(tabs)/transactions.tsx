import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { TransactionItem } from "@/components/TransactionItem";
import { Transaction, useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

type SortKey = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";
type FilterType = "all" | "income" | "expense";

export default function TransactionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { transactions, formatAmount } = useFinance();

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [sortKey, setSortKey] = useState<SortKey>("date_desc");
  const [showSort, setShowSort] = useState(false);

  const filtered = useMemo(() => {
    let list = [...transactions];
    if (filterType !== "all") list = list.filter((t) => t.type === filterType);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (t) => t.category.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || String(t.amount).includes(q)
      );
    }
    switch (sortKey) {
      case "date_desc": list.sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time)); break;
      case "date_asc": list.sort((a, b) => a.date.localeCompare(b.date)); break;
      case "amount_desc": list.sort((a, b) => b.amount - a.amount); break;
      case "amount_asc": list.sort((a, b) => a.amount - b.amount); break;
    }
    return list;
  }, [transactions, search, filterType, sortKey]);

  const grouped = useMemo(() => {
    const map: Record<string, Transaction[]> = {};
    filtered.forEach((tx) => {
      if (!map[tx.date]) map[tx.date] = [];
      map[tx.date].push(tx);
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const flatItems: (string | Transaction)[] = useMemo(() => {
    const items: (string | Transaction)[] = [];
    grouped.forEach(([date, txs]) => {
      items.push(date);
      txs.forEach((tx) => items.push(tx));
    });
    return items;
  }, [grouped]);

  const totalIncome = useMemo(() => filtered.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0), [filtered]);
  const totalExpense = useMemo(() => filtered.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0), [filtered]);

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  function formatHeaderDate(dateStr: string) {
    const d = new Date(dateStr + "T00:00:00");
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const txDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diff = today.getTime() - txDay.getTime();
    if (diff === 0) return `Today — Total ${formatAmount(filtered.filter((t) => t.date === dateStr).reduce((s, t) => s + (t.type === "expense" ? t.amount : -t.amount), 0) < 0 ? "" : "")}`;
    if (diff === 86400000) return "Yesterday";
    return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  }

  const SORT_OPTIONS: { key: SortKey; label: string }[] = [
    { key: "date_desc", label: "Newest first" },
    { key: "date_asc", label: "Oldest first" },
    { key: "amount_desc", label: "Highest amount" },
    { key: "amount_asc", label: "Lowest amount" },
  ];

  const renderItem = ({ item }: { item: string | Transaction }) => {
    if (typeof item === "string") {
      const dayTxs = filtered.filter((t) => t.date === item);
      const dayTotal = dayTxs.reduce((s, t) => s + (t.type === "expense" ? -t.amount : t.amount), 0);
      const d = new Date(item + "T00:00:00");
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const txDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const diff = today.getTime() - txDay.getTime();
      let label = diff === 0 ? "Today" : diff === 86400000 ? "Yesterday" :
        d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      return (
        <View style={styles.dateHeaderRow}>
          <Text style={[styles.dateHeader, { color: colors.mutedForeground }]}>{label}</Text>
          <Text style={[styles.dateTotal, { color: dayTotal >= 0 ? colors.income : colors.expense }]}>
            Total {dayTotal >= 0 ? "+" : "−"}{formatAmount(Math.abs(dayTotal))}
          </Text>
        </View>
      );
    }
    return (
      <TransactionItem
        transaction={item}
        onPress={() => router.push({ pathname: "/add-transaction", params: { id: item.id } })}
      />
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, backgroundColor: colors.background }]}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Transactions</Text>
          <TouchableOpacity
            style={[styles.sortBtn, { backgroundColor: colors.card }]}
            onPress={() => setShowSort(!showSort)}
          >
            <Feather name="sliders" size={15} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Summary pills */}
        <View style={styles.pillRow}>
          <View style={[styles.pill, { backgroundColor: colors.incomeBackground }]}>
            <Feather name="arrow-down-left" size={12} color={colors.income} />
            <Text style={[styles.pillText, { color: colors.income }]}>{formatAmount(totalIncome)}</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: colors.expenseBackground }]}>
            <Feather name="arrow-up-right" size={12} color={colors.expense} />
            <Text style={[styles.pillText, { color: colors.expense }]}>{formatAmount(totalExpense)}</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: colors.secondary }]}>
            <Feather name="list" size={12} color={colors.primary} />
            <Text style={[styles.pillText, { color: colors.primary }]}>{filtered.length} tx</Text>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchRow, { backgroundColor: colors.card }]}>
          <Feather name="search" size={15} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search transactions..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={15} color={colors.mutedForeground} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filter chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChips}>
          {(["all", "income", "expense"] as FilterType[]).map((f) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.chip,
                { backgroundColor: filterType === f ? colors.primary : colors.card },
              ]}
              onPress={() => setFilterType(f)}
            >
              <Text style={[styles.chipText, { color: filterType === f ? "#FFF" : colors.mutedForeground }]}>
                {f === "all" ? "All" : f === "income" ? "Income" : "Expenses"}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Sort dropdown */}
        {showSort ? (
          <View style={[styles.sortDropdown, { backgroundColor: colors.card }]}>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[styles.sortOption, { borderBottomColor: colors.border }]}
                onPress={() => { setSortKey(opt.key); setShowSort(false); }}
              >
                <Text style={[styles.sortOptionText, { color: colors.foreground }]}>{opt.label}</Text>
                {sortKey === opt.key ? <Feather name="check" size={14} color={colors.primary} /> : null}
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </View>

      {flatItems.length === 0 ? (
        <View style={{ flex: 1, justifyContent: "center" }}>
          <EmptyState
            icon="inbox"
            title="No transactions found"
            description={search ? "Try a different search term" : "Tap + to add your first transaction"}
          />
        </View>
      ) : (
        <FlatList
          data={flatItems}
          keyExtractor={(item, i) => (typeof item === "string" ? `h-${item}` : item.id)}
          renderItem={renderItem}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingBottom: 10, gap: 10 },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  sortBtn: {
    width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center",
    shadowColor: "#7C3AED", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
  },
  pillRow: { flexDirection: "row", gap: 8 },
  pill: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  pillText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  filterChips: { gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  sortDropdown: {
    position: "absolute", right: 16, top: "100%", zIndex: 100,
    borderRadius: 14, overflow: "hidden",
    shadowColor: "#7C3AED", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 12, elevation: 8, width: 180,
  },
  sortOption: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  sortOptionText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  dateHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8, marginTop: 4 },
  dateHeader: { fontSize: 12, fontFamily: "Inter_500Medium" },
  dateTotal: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
