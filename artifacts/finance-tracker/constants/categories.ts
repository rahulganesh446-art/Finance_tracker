export interface CategoryDef {
  id: string;
  name: string;
  type: "income" | "expense";
  icon: string;
  color: string;
  isDefault: boolean;
}

export const DEFAULT_EXPENSE_CATEGORIES: CategoryDef[] = [
  { id: "food", name: "Food & Dining", type: "expense", icon: "coffee", color: "#FF6B6B", isDefault: true },
  { id: "transport", name: "Transport", type: "expense", icon: "truck", color: "#4ECDC4", isDefault: true },
  { id: "rent", name: "Rent", type: "expense", icon: "home", color: "#45B7D1", isDefault: true },
  { id: "utilities", name: "Utilities", type: "expense", icon: "zap", color: "#96CEB4", isDefault: true },
  { id: "groceries", name: "Groceries", type: "expense", icon: "shopping-bag", color: "#FFEAA7", isDefault: true },
  { id: "healthcare", name: "Healthcare", type: "expense", icon: "heart", color: "#DDA0DD", isDefault: true },
  { id: "shopping", name: "Shopping", type: "expense", icon: "shopping-cart", color: "#98D8C8", isDefault: true },
  { id: "entertainment", name: "Entertainment", type: "expense", icon: "music", color: "#F7DC6F", isDefault: true },
  { id: "travel", name: "Travel", type: "expense", icon: "map", color: "#82E0AA", isDefault: true },
  { id: "education", name: "Education", type: "expense", icon: "book", color: "#AED6F1", isDefault: true },
  { id: "insurance", name: "Insurance", type: "expense", icon: "shield", color: "#F0B27A", isDefault: true },
  { id: "investments", name: "Investments", type: "expense", icon: "trending-up", color: "#76D7C4", isDefault: true },
  { id: "misc_expense", name: "Miscellaneous", type: "expense", icon: "more-horizontal", color: "#BDC3C7", isDefault: true },
];

export const DEFAULT_INCOME_CATEGORIES: CategoryDef[] = [
  { id: "salary", name: "Salary", type: "income", icon: "briefcase", color: "#00C896", isDefault: true },
  { id: "freelance", name: "Freelance", type: "income", icon: "code", color: "#00B8A9", isDefault: true },
  { id: "business", name: "Business", type: "income", icon: "bar-chart-2", color: "#0096C7", isDefault: true },
  { id: "interest", name: "Interest", type: "income", icon: "percent", color: "#0077B6", isDefault: true },
  { id: "dividends", name: "Dividends", type: "income", icon: "dollar-sign", color: "#48CAE4", isDefault: true },
  { id: "rental", name: "Rental Income", type: "income", icon: "home", color: "#90E0EF", isDefault: true },
  { id: "other_income", name: "Other Income", type: "income", icon: "plus-circle", color: "#ADE8F4", isDefault: true },
];

export const ALL_DEFAULT_CATEGORIES: CategoryDef[] = [
  ...DEFAULT_INCOME_CATEGORIES,
  ...DEFAULT_EXPENSE_CATEGORIES,
];

export const PAYMENT_METHODS = [
  { key: "cash", label: "Cash", icon: "dollar-sign" },
  { key: "credit_card", label: "Credit Card", icon: "credit-card" },
  { key: "debit_card", label: "Debit Card", icon: "credit-card" },
  { key: "upi", label: "UPI", icon: "smartphone" },
  { key: "bank_transfer", label: "Bank Transfer", icon: "repeat" },
  { key: "wallet", label: "Wallet", icon: "pocket" },
] as const;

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
];
