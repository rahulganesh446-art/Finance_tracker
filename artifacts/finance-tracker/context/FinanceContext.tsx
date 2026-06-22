import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ALL_DEFAULT_CATEGORIES,
  CategoryDef,
  CURRENCIES,
} from "@/constants/categories";

export type TransactionType = "income" | "expense";
export type PaymentMethod =
  | "cash"
  | "credit_card"
  | "debit_card"
  | "upi"
  | "bank_transfer"
  | "wallet";

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  subcategory?: string;
  date: string;
  time: string;
  description: string;
  paymentMethod: PaymentMethod;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  categoryName: string;
  amount: number;
  period: "monthly" | "weekly";
}

export interface UserSettings {
  currency: string;
  currencySymbol: string;
  themeMode: "light" | "dark" | "system";
}

interface FinanceContextType {
  transactions: Transaction[];
  categories: CategoryDef[];
  budgets: Budget[];
  settings: UserSettings;
  isLoaded: boolean;
  addTransaction: (t: Omit<Transaction, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateTransaction: (id: string, t: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addBudget: (b: Omit<Budget, "id">) => Promise<void>;
  updateBudget: (id: string, b: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  addCategory: (c: Omit<CategoryDef, "id" | "isDefault">) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  updateSettings: (s: Partial<UserSettings>) => Promise<void>;
  clearAllData: () => Promise<void>;
  formatAmount: (amount: number) => string;
  getMonthTransactions: (year: number, month: number) => Transaction[];
  getCategoryTotal: (categoryName: string, type: TransactionType, year: number, month: number) => number;
  getMonthlyData: (months: number) => { label: string; income: number; expense: number }[];
  getBudgetSpent: (budget: Budget) => number;
}

const FinanceContext = createContext<FinanceContextType | null>(null);

const DATA_VERSION = "v3_clean";

const KEYS = {
  TRANSACTIONS: "@finance_transactions",
  BUDGETS: "@finance_budgets",
  CATEGORIES: "@finance_categories",
  SETTINGS: "@finance_settings",
  VERSION: "@finance_data_version",
};

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function getSampleTransactions(): Transaction[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const prevM = String(now.getMonth() === 0 ? 12 : now.getMonth()).padStart(2, "0");
  const prevY = now.getMonth() === 0 ? y - 1 : y;

  const t = (
    amount: number,
    type: TransactionType,
    category: string,
    day: number,
    desc: string,
    month = m,
    year = y
  ): Transaction => ({
    id: genId(),
    amount,
    type,
    category,
    date: `${year}-${month}-${String(day).padStart(2, "0")}`,
    time: `${String(8 + Math.floor(Math.random() * 12)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
    description: desc,
    paymentMethod: "bank_transfer",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  return [
    t(5200, "income", "Salary", 1, "Monthly salary", m, y),
    t(800, "income", "Freelance", 10, "Web design project", m, y),
    t(120, "expense", "Food & Dining", 2, "Dinner with friends", m, y),
    t(45, "expense", "Transport", 3, "Monthly bus pass", m, y),
    t(1200, "expense", "Rent", 1, "Monthly rent", m, y),
    t(85, "expense", "Groceries", 5, "Weekly groceries", m, y),
    t(200, "expense", "Shopping", 8, "New shoes", m, y),
    t(60, "expense", "Entertainment", 12, "Netflix + Spotify", m, y),
    t(150, "expense", "Healthcare", 7, "Doctor visit", m, y),
    t(90, "expense", "Utilities", 4, "Electric & water bill", m, y),
    t(5200, "income", "Salary", 1, "Monthly salary", prevM, prevY),
    t(300, "income", "Freelance", 15, "Logo design", prevM, prevY),
    t(95, "expense", "Food & Dining", 3, "Restaurants", prevM, prevY),
    t(1200, "expense", "Rent", 1, "Monthly rent", prevM, prevY),
    t(75, "expense", "Groceries", 6, "Weekly groceries", prevM, prevY),
    t(350, "expense", "Travel", 20, "Weekend trip", prevM, prevY),
    t(60, "expense", "Entertainment", 10, "Netflix + Spotify", prevM, prevY),
    t(90, "expense", "Utilities", 5, "Electric & water bill", prevM, prevY),
  ];
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<CategoryDef[]>(ALL_DEFAULT_CATEGORIES);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    currency: "INR",
    currencySymbol: "₹",
    themeMode: "system",
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const storedVersion = await AsyncStorage.getItem(KEYS.VERSION);
        if (storedVersion !== DATA_VERSION) {
          await AsyncStorage.multiRemove([
            KEYS.TRANSACTIONS,
            KEYS.BUDGETS,
            KEYS.CATEGORIES,
            KEYS.SETTINGS,
          ]);
          await AsyncStorage.setItem(KEYS.VERSION, DATA_VERSION);
          setIsLoaded(true);
          return;
        }

        const [txRaw, budRaw, catRaw, setRaw] = await Promise.all([
          AsyncStorage.getItem(KEYS.TRANSACTIONS),
          AsyncStorage.getItem(KEYS.BUDGETS),
          AsyncStorage.getItem(KEYS.CATEGORIES),
          AsyncStorage.getItem(KEYS.SETTINGS),
        ]);

        if (txRaw) setTransactions(JSON.parse(txRaw));
        if (budRaw) setBudgets(JSON.parse(budRaw));
        if (catRaw) setCategories(JSON.parse(catRaw));
        if (setRaw) setSettings(JSON.parse(setRaw));
      } catch (e) {
        // ignore
      }
      setIsLoaded(true);
    })();
  }, []);

  const saveTransactions = useCallback(async (data: Transaction[]) => {
    setTransactions(data);
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(data));
  }, []);

  const saveBudgets = useCallback(async (data: Budget[]) => {
    setBudgets(data);
    await AsyncStorage.setItem(KEYS.BUDGETS, JSON.stringify(data));
  }, []);

  const saveCategories = useCallback(async (data: CategoryDef[]) => {
    setCategories(data);
    await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(data));
  }, []);

  const addTransaction = useCallback(
    async (t: Omit<Transaction, "id" | "createdAt" | "updatedAt">) => {
      const now = new Date().toISOString();
      const newT: Transaction = { ...t, id: genId(), createdAt: now, updatedAt: now };
      await saveTransactions([newT, ...transactions]);
    },
    [transactions, saveTransactions]
  );

  const updateTransaction = useCallback(
    async (id: string, t: Partial<Transaction>) => {
      const updated = transactions.map((tx) =>
        tx.id === id ? { ...tx, ...t, updatedAt: new Date().toISOString() } : tx
      );
      await saveTransactions(updated);
    },
    [transactions, saveTransactions]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      await saveTransactions(transactions.filter((tx) => tx.id !== id));
    },
    [transactions, saveTransactions]
  );

  const addBudget = useCallback(
    async (b: Omit<Budget, "id">) => {
      const newB: Budget = { ...b, id: genId() };
      await saveBudgets([...budgets, newB]);
    },
    [budgets, saveBudgets]
  );

  const updateBudget = useCallback(
    async (id: string, b: Partial<Budget>) => {
      await saveBudgets(budgets.map((bud) => (bud.id === id ? { ...bud, ...b } : bud)));
    },
    [budgets, saveBudgets]
  );

  const deleteBudget = useCallback(
    async (id: string) => {
      await saveBudgets(budgets.filter((b) => b.id !== id));
    },
    [budgets, saveBudgets]
  );

  const addCategory = useCallback(
    async (c: Omit<CategoryDef, "id" | "isDefault">) => {
      const newC: CategoryDef = { ...c, id: genId(), isDefault: false };
      await saveCategories([...categories, newC]);
    },
    [categories, saveCategories]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      await saveCategories(categories.filter((c) => c.id !== id));
    },
    [categories, saveCategories]
  );

  const updateSettings = useCallback(
    async (s: Partial<UserSettings>) => {
      const updated = { ...settings, ...s };
      setSettings(updated);
      await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
    },
    [settings]
  );

  const formatAmount = useCallback(
    (amount: number) => {
      const sym = settings.currencySymbol;
      return `${sym}${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    },
    [settings.currencySymbol]
  );

  const getMonthTransactions = useCallback(
    (year: number, month: number) => {
      const prefix = `${year}-${String(month).padStart(2, "0")}`;
      return transactions.filter((tx) => tx.date.startsWith(prefix));
    },
    [transactions]
  );

  const getCategoryTotal = useCallback(
    (categoryName: string, type: TransactionType, year: number, month: number) => {
      return getMonthTransactions(year, month)
        .filter((tx) => tx.type === type && tx.category === categoryName)
        .reduce((sum, tx) => sum + tx.amount, 0);
    },
    [getMonthTransactions]
  );

  const getMonthlyData = useCallback(
    (months: number) => {
      const result: { label: string; income: number; expense: number }[] = [];
      const now = new Date();
      for (let i = months - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const y = d.getFullYear();
        const mo = d.getMonth() + 1;
        const txs = getMonthTransactions(y, mo);
        const income = txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
        const expense = txs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
        result.push({
          label: d.toLocaleString("en-US", { month: "short" }),
          income,
          expense,
        });
      }
      return result;
    },
    [getMonthTransactions]
  );

  const clearAllData = useCallback(async () => {
    await AsyncStorage.multiRemove([
      KEYS.TRANSACTIONS,
      KEYS.BUDGETS,
      KEYS.CATEGORIES,
      KEYS.SETTINGS,
    ]);
    await AsyncStorage.setItem(KEYS.VERSION, DATA_VERSION);
    setTransactions([]);
    setBudgets([]);
    setCategories(ALL_DEFAULT_CATEGORIES);
    setSettings({ currency: "INR", currencySymbol: "₹", themeMode: "system" });
  }, []);

  const getBudgetSpent = useCallback(
    (budget: Budget) => {
      const now = new Date();
      if (budget.period === "monthly") {
        return getMonthTransactions(now.getFullYear(), now.getMonth() + 1)
          .filter((tx) => tx.type === "expense" && tx.category === budget.categoryName)
          .reduce((sum, tx) => sum + tx.amount, 0);
      }
      const startOfWeek = new Date();
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
      return transactions
        .filter((tx) => {
          const txDate = new Date(tx.date);
          return (
            tx.type === "expense" &&
            tx.category === budget.categoryName &&
            txDate >= startOfWeek
          );
        })
        .reduce((sum, tx) => sum + tx.amount, 0);
    },
    [transactions, getMonthTransactions]
  );

  const value = useMemo(
    () => ({
      transactions,
      categories,
      budgets,
      settings,
      isLoaded,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addBudget,
      updateBudget,
      deleteBudget,
      addCategory,
      deleteCategory,
      updateSettings,
      clearAllData,
      formatAmount,
      getMonthTransactions,
      getCategoryTotal,
      getMonthlyData,
      getBudgetSpent,
    }),
    [
      transactions, categories, budgets, settings, isLoaded,
      addTransaction, updateTransaction, deleteTransaction,
      addBudget, updateBudget, deleteBudget,
      addCategory, deleteCategory, updateSettings, clearAllData,
      formatAmount, getMonthTransactions, getCategoryTotal, getMonthlyData, getBudgetSpent,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextType {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used within FinanceProvider");
  return ctx;
}
