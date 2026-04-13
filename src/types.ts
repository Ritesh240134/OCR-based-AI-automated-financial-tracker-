export type TransactionCategory = 'Dining' | 'Electronics' | 'Transport' | 'Housing' | 'Groceries' | 'Travel & Tourism' | 'Other';

export interface Transaction {
  id: string;
  merchant: string;
  category: TransactionCategory;
  date: string; // ISO date string or formatted date
  amount: number;
  isAnomaly?: boolean;
}

export interface Budget {
  spent: number;
  total: number;
}

export interface CategoryBreakdown {
  category: TransactionCategory;
  amount: number;
  percentage: number;
  colorHex: string;
}

export interface Insight {
  id: string;
  title: string;
  description: string;
  type: 'positive' | 'negative' | 'alert';
}

export interface OCRItem {
  name: string;
  price: number;
}

export interface OCRResult {
  merchant: string;
  date: string;
  subtotal: number;
  tax: number;
  total: number;
  items?: OCRItem[];
  confidence: number;
  fileName?: string;
}
