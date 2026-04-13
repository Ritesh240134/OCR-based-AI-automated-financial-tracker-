import { Transaction, Budget } from '../types';

export interface WeeklySpending {
  day: string;
  amount: number;
  label: string;
}

export interface AccountSummary {
  totalSpent: number;
  totalSpentTrend: number;
  income: number;
  incomeTrend: number;
  savings: number;
  savingsTrend: number;
  investments: number;
  investmentsTrend: number;
}

export interface BudgetCategory {
  name: string;
  icon: string;
  spent: number;
  limit: number;
  color: string;
}

let mockTransactions: Transaction[] = [
  {
    id: 't1',
    merchant: 'Apple Store Soho',
    category: 'Electronics',
    date: new Date().toISOString(),
    amount: -1299.00
  },
  {
    id: 't2',
    merchant: 'Le Petit Bistro',
    category: 'Dining',
    date: new Date(Date.now() - 86400000).toISOString(),
    amount: -85.00,
    isAnomaly: true
  },
  {
    id: 't3',
    merchant: 'Uber Trip',
    category: 'Transport',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    amount: -24.50
  },
  {
    id: 't4',
    merchant: 'ConEd Utility',
    category: 'Housing',
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    amount: -142.10
  },
  {
    id: 't5',
    merchant: 'Whole Foods Market',
    category: 'Groceries',
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    amount: -67.30
  },
  {
    id: 't6',
    merchant: 'Netflix Premium',
    category: 'Other',
    date: new Date(Date.now() - 86400000 * 4).toISOString(),
    amount: -22.99
  },
  {
    id: 't7',
    merchant: 'Shell Gas Station',
    category: 'Transport',
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    amount: -58.40
  },
  {
    id: 't8',
    merchant: 'Starbucks Reserve',
    category: 'Dining',
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    amount: -12.75
  }
];

export const transactionService = {
  async getRecentTransactions(limit = 10): Promise<Transaction[]> {
    await new Promise(resolve => setTimeout(resolve, 600));
    return [...mockTransactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, limit);
  },

  async getTotalThisMonth(): Promise<number> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return 12482.50;
  },

  async getBudget(): Promise<Budget> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      spent: 1240,
      total: 2000
    };
  },

  async getAnomalies(): Promise<Transaction[]> {
    return mockTransactions.filter(t => t.isAnomaly);
  },

  async addTransaction(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
    const newTx: Transaction = {
      ...transaction,
      id: Math.random().toString(36).substring(7)
    };
    mockTransactions.push(newTx);
    return newTx;
  },

  async getWeeklySpending(): Promise<WeeklySpending[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const amounts = [420, 185, 890, 340, 1560, 280, 720];
    return days.map((day, i) => ({
      day,
      amount: amounts[i],
      label: `$${amounts[i]}`
    }));
  },

  async getAccountSummary(): Promise<AccountSummary> {
    await new Promise(resolve => setTimeout(resolve, 350));
    return {
      totalSpent: 12482.50,
      totalSpentTrend: -4.2,
      income: 18200.00,
      incomeTrend: 8.2,
      savings: 5717.50,
      savingsTrend: 18.4,
      investments: 42850.00,
      investmentsTrend: 6.8,
    };
  },

  async getBudgetCategories(): Promise<BudgetCategory[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return [
      { name: 'Housing', icon: '🏠', spent: 3200, limit: 4500, color: '#0ea5e9' },
      { name: 'Dining', icon: '🍽️', spent: 680, limit: 800, color: '#f59e0b' },
      { name: 'Transport', icon: '🚗', spent: 290, limit: 600, color: '#2dd4bf' },
      { name: 'Groceries', icon: '🛒', spent: 420, limit: 500, color: '#34d399' },
      { name: 'Entertainment', icon: '🎬', spent: 150, limit: 300, color: '#e879f9' },
    ];
  }
};
