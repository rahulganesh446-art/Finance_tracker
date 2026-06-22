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

export type TransactionType = "income" | "expense" | "transfer";

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  accountId: string;
  date: string;
  time: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Account {
  id: string;
  name: string;
  icon: string;
  color: string;
  balance: number;
  isDefault: boolean;
}

export interface Budget {
  id: string;
  categoryName: string;
  amount: number;
  period: "monthly";
  month: number;
  year: number;
}

export interface UserSettings {
  currency: string;
  currencySymbol: string;
  onboardingComplete: boolean;
  crashReportsEnabled: boolean;
  remindersEnabled: boolean;
  tutorialComplete: boolean;
}

interface FinanceContextType {
  transactions: Transaction[];
  categories: CategoryDef[];
  budgets: Budget[];
  accounts: Account[];
  settings: UserSettings;
  isLoaded: boolean;
  addTransaction: (t: Omit<Transaction, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateTransaction: (id: string, t: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addBudget: (b: Omit<Budget, "id">) => Promise<void>;
  updateBudget: (id: string, b: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  addCategory: (c: Omit<CategoryDef, "id" | "isDefault">) => Promise<void>;
  updateCategory: (id: string, c: Partial<CategoryDef>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addAccount: (a: Omit<Account, "id" | "isDefault">) => Promise<void>;
  updateAccount: (id: string, a: Partial<Account>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  updateSettings: (s: Partial<UserSettings>) => Promise<void>;
  clearAllData: () => Promise<void>;
  formatAmount: (amount: number) => string;
  getMonthTransactions: (year: number, month: number) => Transaction[];
  getCategoryTotal: (categoryName: string, type: "income" | "expense", year: number, month: number) => number;
  getBudgetSpent: (budget: Budget) => number;
  getAccountBalance: (accountId: string) => number;
  getTotalBalance: () => number;
}

const FinanceContext = createContext<FinanceContextType | null>(null);

const DATA_VERSION = "mymoney_v1";

const KEYS = {
  TRANSACTIONS: "@mymoney_transactions",
  BUDGETS: "@mymoney_budgets",
  CATEGORIES: "@mymoney_categories",
  SETTINGS: "@mymoney_settings",
  ACCOUNTS: "@mymoney_accounts",
  VERSION: "@mymoney_data_version",
};

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

const DEFAULT_ACCOUNTS: Account[] = [
  { id: "card", name: "Card", icon: "credit-card", color: "#2D6A4F", balance: 0, isDefault: true },
  { id: "cash", name: "Cash", icon: "dollar-sign", color: "#F59E0B", balance: 0, isDefault: true },
  { id: "savings", name: "Savings", icon: "archive", color: "#3B82F6", balance: 0, isDefault: true },
];

const DEFAULT_SETTINGS: UserSettings = {
  currency: "INR",
  currencySymbol: "₹",
  onboardingComplete: false,
  crashReportsEnabled: false,
  remindersEnabled: false,
  tutorialComplete: false,
};

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<CategoryDef[]>(ALL_DEFAULT_CATEGORIES);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [accounts, setAccounts] = useState<Account[]>(DEFAULT_ACCOUNTS);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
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
            KEYS.ACCOUNTS,
          ]);
          await AsyncStorage.setItem(KEYS.VERSION, DATA_VERSION);
          setIsLoaded(true);
          return;
        }

        const [txRaw, budRaw, catRaw, setRaw, accRaw] = await Promise.all([
          AsyncStorage.getItem(KEYS.TRANSACTIONS),
          AsyncStorage.getItem(KEYS.BUDGETS),
          AsyncStorage.getItem(KEYS.CATEGORIES),
          AsyncStorage.getItem(KEYS.SETTINGS),
          AsyncStorage.getItem(KEYS.ACCOUNTS),
        ]);

        if (txRaw) setTransactions(JSON.parse(txRaw));
        if (budRaw) setBudgets(JSON.parse(budRaw));
        if (catRaw) setCategories(JSON.parse(catRaw));
        if (setRaw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(setRaw) });
        if (accRaw) setAccounts(JSON.parse(accRaw));
      } catch (_e) {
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

  const saveAccounts = useCallback(async (data: Account[]) => {
    setAccounts(data);
    await AsyncStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(data));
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

  const updateCategory = useCallback(
    async (id: string, c: Partial<CategoryDef>) => {
      await saveCategories(categories.map((cat) => (cat.id === id ? { ...cat, ...c } : cat)));
    },
    [categories, saveCategories]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      await saveCategories(categories.filter((c) => c.id !== id));
    },
    [categories, saveCategories]
  );

  const addAccount = useCallback(
    async (a: Omit<Account, "id" | "isDefault">) => {
      const newA: Account = { ...a, id: genId(), isDefault: false };
      await saveAccounts([...accounts, newA]);
    },
    [accounts, saveAccounts]
  );

  const updateAccount = useCallback(
    async (id: string, a: Partial<Account>) => {
      await saveAccounts(accounts.map((acc) => (acc.id === id ? { ...acc, ...a } : acc)));
    },
    [accounts, saveAccounts]
  );

  const deleteAccount = useCallback(
    async (id: string) => {
      await saveAccounts(accounts.filter((a) => a.id !== id));
    },
    [accounts, saveAccounts]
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
    (categoryName: string, type: "income" | "expense", year: number, month: number) => {
      return getMonthTransactions(year, month)
        .filter((tx) => tx.type === type && tx.category === categoryName)
        .reduce((sum, tx) => sum + tx.amount, 0);
    },
    [getMonthTransactions]
  );

  const getBudgetSpent = useCallback(
    (budget: Budget) => {
      return getMonthTransactions(budget.year, budget.month)
        .filter((tx) => tx.type === "expense" && tx.category === budget.categoryName)
        .reduce((sum, tx) => sum + tx.amount, 0);
    },
    [getMonthTransactions]
  );

  const getAccountBalance = useCallback(
    (accountId: string) => {
      const account = accounts.find((a) => a.id === accountId);
      const initialBalance = account?.balance ?? 0;
      const txBalance = transactions
        .filter((tx) => tx.accountId === accountId && tx.type !== "transfer")
        .reduce((sum, tx) => sum + (tx.type === "income" ? tx.amount : -tx.amount), 0);
      return initialBalance + txBalance;
    },
    [accounts, transactions]
  );

  const getTotalBalance = useCallback(() => {
    return accounts.reduce((sum, acc) => sum + getAccountBalance(acc.id), 0);
  }, [accounts, getAccountBalance]);

  const clearAllData = useCallback(async () => {
    await AsyncStorage.multiRemove([
      KEYS.TRANSACTIONS,
      KEYS.BUDGETS,
      KEYS.CATEGORIES,
      KEYS.SETTINGS,
      KEYS.ACCOUNTS,
    ]);
    await AsyncStorage.setItem(KEYS.VERSION, DATA_VERSION);
    setTransactions([]);
    setBudgets([]);
    setCategories(ALL_DEFAULT_CATEGORIES);
    setAccounts(DEFAULT_ACCOUNTS);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const value = useMemo(
    () => ({
      transactions,
      categories,
      budgets,
      accounts,
      settings,
      isLoaded,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addBudget,
      updateBudget,
      deleteBudget,
      addCategory,
      updateCategory,
      deleteCategory,
      addAccount,
      updateAccount,
      deleteAccount,
      updateSettings,
      clearAllData,
      formatAmount,
      getMonthTransactions,
      getCategoryTotal,
      getBudgetSpent,
      getAccountBalance,
      getTotalBalance,
    }),
    [
      transactions, categories, budgets, accounts, settings, isLoaded,
      addTransaction, updateTransaction, deleteTransaction,
      addBudget, updateBudget, deleteBudget,
      addCategory, updateCategory, deleteCategory,
      addAccount, updateAccount, deleteAccount,
      updateSettings, clearAllData,
      formatAmount, getMonthTransactions, getCategoryTotal,
      getBudgetSpent, getAccountBalance, getTotalBalance,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextType {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used within FinanceProvider");
  return ctx;
}
