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
import { FAB } from "@/components/FAB";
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
        (t) =>
          t.category.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          String(t.amount).includes(q)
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
      const key = tx.date;
      if (!map[key]) map[key] = [];
      map[key].push(tx);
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

  const topInsetPad = Platform.OS === "web" ? 67 : insets.top;

  function formatHeaderDate(dateStr: string) {
    const d = new Date(dateStr + "T00:00:00");
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const txDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diff = today.getTime() - txDay.getTime();
    if (diff === 0) return "Today";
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
      return (
        <Text style={[styles.dateHeader, { color: colors.mutedForeground }]}>
          {formatHeaderDate(item)}
        </Text>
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
      <View style={[styles.topBar, { paddingTop: topInsetPad + 8, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Transactions</Text>

        {/* Summary strip */}
        <View style={styles.summaryStrip}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>In</Text>
            <Text style={[styles.summaryAmt, { color: colors.income }]}>{formatAmount(totalIncome)}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Out</Text>
            <Text style={[styles.summaryAmt, { color: colors.expense }]}>{formatAmount(totalExpense)}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Count</Text>
            <Text style={[styles.summaryAmt, { color: colors.foreground }]}>{filtered.length}</Text>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search transactions..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filters */}
        <View style={styles.filtersRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChips}>
            {(["all", "income", "expense"] as FilterType[]).map((f) => (
              <TouchableOpacity
                key={f}
                style={[
                  styles.chip,
                  {
                    backgroundColor: filterType === f ? colors.primary : colors.muted,
                    borderColor: filterType === f ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setFilterType(f)}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: filterType === f ? colors.primaryForeground : colors.mutedForeground },
                  ]}
                >
                  {f === "all" ? "All" : f === "income" ? "Income" : "Expenses"}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity
            style={[styles.sortBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
            onPress={() => setShowSort(!showSort)}
          >
            <Feather name="sliders" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {/* Sort dropdown */}
        {showSort ? (
          <View style={[styles.sortDropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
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

      {/* List */}
      {flatItems.length === 0 ? (
        <EmptyState
          icon="inbox"
          title="No transactions found"
          description={search ? "Try a different search term" : "Add your first transaction"}
          actionLabel="Add Transaction"
          onAction={() => router.push("/add-transaction")}
        />
      ) : (
        <FlatList
          data={flatItems}
          keyExtractor={(item, i) => (typeof item === "string" ? `header-${item}` : item.id)}
          renderItem={renderItem}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
        />
      )}
      <FAB />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 10 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  summaryStrip: { flexDirection: "row", gap: 0 },
  summaryItem: { flex: 1, alignItems: "center", gap: 2 },
  summaryLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  summaryAmt: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  divider: { width: 1, marginVertical: 4 },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  filtersRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  filterChips: { gap: 8, paddingRight: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  sortBtn: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  sortDropdown: {
    position: "absolute",
    right: 16,
    top: "100%",
    zIndex: 100,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    width: 180,
  },
  sortOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  sortOptionText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  dateHeader: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 8, marginTop: 4 },
});
