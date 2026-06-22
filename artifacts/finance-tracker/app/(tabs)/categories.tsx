import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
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

import { CategoryDef } from "@/constants/categories";
import { useFinance } from "@/context/FinanceContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_ICONS = [
  "coffee", "truck", "home", "zap", "shopping-bag", "heart", "activity",
  "shopping-cart", "music", "map", "book", "shield", "phone", "tag",
  "briefcase", "star", "gift", "award", "scissors", "percent",
  "file-text", "smartphone", "users", "map-pin", "rotate-ccw",
  "plus-circle", "more-horizontal", "credit-card", "dollar-sign", "bar-chart-2",
] as const;

const CATEGORY_COLORS = [
  "#EF4444", "#F97316", "#F59E0B", "#84CC16", "#10B981",
  "#06B6D4", "#3B82F6", "#6366F1", "#8B5CF6", "#EC4899",
  "#FF9EBC", "#4ECDC4", "#FF6B35", "#2D6A4F", "#64748B",
];

export default function CategoriesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { categories, getTotalBalance, formatAmount, addCategory, updateCategory, deleteCategory } = useFinance();

  const [showForm, setShowForm] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryDef | null>(null);
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState<"income" | "expense">("expense");
  const [formIcon, setFormIcon] = useState("tag");
  const [formColor, setFormColor] = useState(CATEGORY_COLORS[0]);
  const [showMenu, setShowMenu] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 24 : insets.top;

  const incomeCategories = categories.filter((c) => c.type === "income");
  const expenseCategories = categories.filter((c) => c.type === "expense");
  const totalBalance = getTotalBalance();

  function openAddForm(type: "income" | "expense") {
    setEditingCat(null);
    setFormName("");
    setFormType(type);
    setFormIcon("tag");
    setFormColor(CATEGORY_COLORS[0]);
    setShowForm(true);
  }

  function openEditForm(cat: CategoryDef) {
    setEditingCat(cat);
    setFormName(cat.name);
    setFormType(cat.type);
    setFormIcon(cat.icon);
    setFormColor(cat.color);
    setShowForm(true);
    setShowMenu(null);
  }

  async function handleSave() {
    if (!formName.trim()) return;
    if (editingCat) {
      await updateCategory(editingCat.id, {
        name: formName.trim(),
        icon: formIcon,
        color: formColor,
      });
    } else {
      await addCategory({
        name: formName.trim(),
        type: formType,
        icon: formIcon,
        color: formColor,
      });
    }
    setShowForm(false);
  }

  const renderCategoryRow = (cat: CategoryDef) => (
    <View key={cat.id} style={[styles.catRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.catIcon, { backgroundColor: cat.color + "22" }]}>
        <Feather name={cat.icon as any} size={18} color={cat.color} />
      </View>
      <Text style={[styles.catName, { color: colors.foreground }]}>{cat.name}</Text>
      <TouchableOpacity
        onPress={() => setShowMenu(showMenu === cat.id ? null : cat.id)}
        hitSlop={12}
        style={styles.menuBtn}
      >
        <Feather name="more-horizontal" size={18} color={colors.mutedForeground} />
      </TouchableOpacity>
      {showMenu === cat.id && (
        <View style={[styles.menuDropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.menuItem, { borderBottomColor: colors.border }]}
            onPress={() => openEditForm(cat)}
          >
            <Feather name="edit-2" size={14} color={colors.primary} />
            <Text style={[styles.menuItemText, { color: colors.foreground }]}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => { deleteCategory(cat.id); setShowMenu(null); }}
          >
            <Feather name="trash-2" size={14} color={colors.expense} />
            <Text style={[styles.menuItemText, { color: colors.expense }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: topPad + 8 }]}>
        <View style={[styles.totalCard, { backgroundColor: colors.primary }]}>
          <Text style={styles.totalLabel}>All Accounts</Text>
          <Text style={styles.totalAmount}>{formatAmount(totalBalance)}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
      >
        <View style={[styles.sectionHeader, { backgroundColor: colors.incomeBackground }]}>
          <Feather name="arrow-down-left" size={14} color={colors.income} />
          <Text style={[styles.sectionTitle, { color: colors.income }]}>Income Categories</Text>
          <Text style={[styles.sectionCount, { color: colors.income }]}>{incomeCategories.length}</Text>
        </View>
        {incomeCategories.map(renderCategoryRow)}
        <TouchableOpacity
          style={[styles.addCatBtn, { borderColor: colors.income }]}
          onPress={() => openAddForm("income")}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={16} color={colors.income} />
          <Text style={[styles.addCatText, { color: colors.income }]}>ADD NEW CATEGORY</Text>
        </TouchableOpacity>

        <View style={[styles.sectionHeader, { backgroundColor: colors.expenseBackground, marginTop: 12 }]}>
          <Feather name="arrow-up-right" size={14} color={colors.expense} />
          <Text style={[styles.sectionTitle, { color: colors.expense }]}>Expense Categories</Text>
          <Text style={[styles.sectionCount, { color: colors.expense }]}>{expenseCategories.length}</Text>
        </View>
        {expenseCategories.map(renderCategoryRow)}
        <TouchableOpacity
          style={[styles.addCatBtn, { borderColor: colors.expense }]}
          onPress={() => openAddForm("expense")}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={16} color={colors.expense} />
          <Text style={[styles.addCatText, { color: colors.expense }]}>ADD NEW CATEGORY</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showForm} transparent animationType="slide" onRequestClose={() => setShowForm(false)}>
        <View style={styles.formOverlay}>
          <View style={[styles.formSheet, { backgroundColor: colors.card }]}>
            <View style={styles.formHeader}>
              <Text style={[styles.formTitle, { color: colors.foreground }]}>
                {editingCat ? "Edit Category" : "New Category"}
              </Text>
              <TouchableOpacity onPress={() => setShowForm(false)}>
                <Feather name="x" size={22} color={colors.foreground} />
              </TouchableOpacity>
            </View>

            {!editingCat && (
              <>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Type</Text>
                <View style={[styles.typeToggle, { backgroundColor: colors.muted }]}>
                  {(["expense", "income"] as const).map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[
                        styles.typeBtn,
                        formType === t && {
                          backgroundColor: t === "expense" ? colors.expense : colors.income,
                        },
                      ]}
                      onPress={() => setFormType(t)}
                    >
                      <Text style={[styles.typeBtnText, { color: formType === t ? "#FFF" : colors.mutedForeground }]}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Category Name</Text>
            <TextInput
              style={[styles.textInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={formName}
              onChangeText={setFormName}
              placeholder="e.g., Food, Transport..."
              placeholderTextColor={colors.mutedForeground}
            />

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.iconScroll}>
              {CATEGORY_ICONS.map((ic) => (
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
            </ScrollView>

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Color</Text>
            <View style={styles.colorRow}>
              {CATEGORY_COLORS.map((col) => (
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
              <Text style={styles.saveBtnText}>{editingCat ? "Save Changes" : "Add Category"}</Text>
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
  content: { paddingHorizontal: 16, gap: 8 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    marginBottom: 4,
  },
  sectionTitle: { flex: 1, fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  sectionCount: { fontSize: 12, fontFamily: "Inter_700Bold" },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
    position: "relative",
  },
  catIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  catName: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold" },
  menuBtn: { padding: 4 },
  menuDropdown: {
    position: "absolute",
    right: 16,
    top: 46,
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
  addCatBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: "dashed",
    marginTop: 4,
  },
  addCatText: { fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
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
  typeToggle: { flexDirection: "row", borderRadius: 10, padding: 3, gap: 3 },
  typeBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: "center" },
  typeBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  textInput: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  iconScroll: { gap: 8, paddingVertical: 4 },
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
  saveBtn: { padding: 15, borderRadius: 14, alignItems: "center", marginTop: 4 },
  saveBtnText: { color: "#FFF", fontSize: 15, fontFamily: "Inter_700Bold" },
});
