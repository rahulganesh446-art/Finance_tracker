export interface CategoryDef {
  id: string;
  name: string;
  type: "income" | "expense";
  icon: string;
  color: string;
  isDefault: boolean;
}

export const DEFAULT_EXPENSE_CATEGORIES: CategoryDef[] = [
  { id: "baby", name: "Baby", type: "expense", icon: "heart", color: "#FF9EBC", isDefault: true },
  { id: "beauty", name: "Beauty", type: "expense", icon: "star", color: "#E91E8C", isDefault: true },
  { id: "bills", name: "Bills", type: "expense", icon: "file-text", color: "#FF6B35", isDefault: true },
  { id: "car", name: "Car", type: "expense", icon: "truck", color: "#4ECDC4", isDefault: true },
  { id: "clothing", name: "Clothing", type: "expense", icon: "tag", color: "#A78BFA", isDefault: true },
  { id: "education", name: "Education", type: "expense", icon: "book", color: "#3B82F6", isDefault: true },
  { id: "electronics", name: "Electronics", type: "expense", icon: "smartphone", color: "#6366F1", isDefault: true },
  { id: "entertainment", name: "Entertainment", type: "expense", icon: "music", color: "#F59E0B", isDefault: true },
  { id: "food", name: "Food", type: "expense", icon: "coffee", color: "#EF4444", isDefault: true },
  { id: "health", name: "Health", type: "expense", icon: "activity", color: "#10B981", isDefault: true },
  { id: "home", name: "Home", type: "expense", icon: "home", color: "#8B5CF6", isDefault: true },
  { id: "insurance", name: "Insurance", type: "expense", icon: "shield", color: "#06B6D4", isDefault: true },
  { id: "shopping", name: "Shopping", type: "expense", icon: "shopping-bag", color: "#F97316", isDefault: true },
  { id: "social", name: "Social", type: "expense", icon: "users", color: "#EC4899", isDefault: true },
  { id: "sport", name: "Sport", type: "expense", icon: "zap", color: "#84CC16", isDefault: true },
  { id: "tax", name: "Tax", type: "expense", icon: "percent", color: "#64748B", isDefault: true },
  { id: "telephone", name: "Telephone", type: "expense", icon: "phone", color: "#0EA5E9", isDefault: true },
  { id: "transportation", name: "Transportation", type: "expense", icon: "map-pin", color: "#F59E0B", isDefault: true },
  { id: "misc_expense", name: "Others", type: "expense", icon: "more-horizontal", color: "#9CA3AF", isDefault: true },
];

export const DEFAULT_INCOME_CATEGORIES: CategoryDef[] = [
  { id: "awards", name: "Awards", type: "income", icon: "award", color: "#F59E0B", isDefault: true },
  { id: "coupons", name: "Coupons", type: "income", icon: "scissors", color: "#EC4899", isDefault: true },
  { id: "grants", name: "Grants", type: "income", icon: "gift", color: "#8B5CF6", isDefault: true },
  { id: "lottery", name: "Lottery", type: "income", icon: "star", color: "#F97316", isDefault: true },
  { id: "refunds", name: "Refunds", type: "income", icon: "rotate-ccw", color: "#06B6D4", isDefault: true },
  { id: "rental", name: "Rental", type: "income", icon: "home", color: "#10B981", isDefault: true },
  { id: "salary", name: "Salary", type: "income", icon: "briefcase", color: "#2D6A4F", isDefault: true },
  { id: "sale", name: "Sale", type: "income", icon: "shopping-cart", color: "#3B82F6", isDefault: true },
  { id: "other_income", name: "Others", type: "income", icon: "plus-circle", color: "#9CA3AF", isDefault: true },
];

export const ALL_DEFAULT_CATEGORIES: CategoryDef[] = [
  ...DEFAULT_INCOME_CATEGORIES,
  ...DEFAULT_EXPENSE_CATEGORIES,
];

export const CURRENCIES = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "CAD", symbol: "CA$", name: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "CHF", symbol: "Fr", name: "Swiss Franc" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan" },
  { code: "BRL", symbol: "R$", name: "Brazilian Real" },
  { code: "KRW", symbol: "₩", name: "South Korean Won" },
  { code: "MXN", symbol: "MX$", name: "Mexican Peso" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "HKD", symbol: "HK$", name: "Hong Kong Dollar" },
  { code: "SEK", symbol: "kr", name: "Swedish Krona" },
];
