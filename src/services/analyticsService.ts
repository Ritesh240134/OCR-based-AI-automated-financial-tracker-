import { CategoryBreakdown, Insight, Transaction } from '../types';

export const analyticsService = {
  async getCategoryBreakdown(): Promise<CategoryBreakdown[]> {
    await new Promise(resolve => setTimeout(resolve, 800));
    return [
      { category: 'Housing', amount: 4500, percentage: 35, colorHex: '#0ea5e9' },
      { category: 'Dining', amount: 2100, percentage: 20, colorHex: '#34d399' },
      { category: 'Electronics', amount: 1500, percentage: 15, colorHex: '#818cf8' },
      { category: 'Transport', amount: 800, percentage: 10, colorHex: '#f59e0b' },
      { category: 'Other', amount: 600, percentage: 20, colorHex: '#f43f5e' }
    ];
  },

  async getInsights(): Promise<Insight[]> {
    await new Promise(resolve => setTimeout(resolve, 700));
    return [
      {
        id: 'i1',
        title: 'Utility Optimization',
        description: 'Saved $204.15 on utilities this month by switching to energy-saving presets.',
        type: 'positive'
      },
      {
        id: 'i2',
        title: 'Caffeine Spike',
        description: 'You spent 15% more on coffee shops this month compared to your 3-month average.',
        type: 'negative'
      },
      {
        id: 'i3',
        title: 'Investment Opportunity',
        description: 'Your surplus liquidity is 12% higher. Consider allocating $1,200 to your index fund.',
        type: 'positive'
      }
    ];
  },

  async getSignificantVariances(): Promise<(Transaction & { variance: number })[]> {
    await new Promise(resolve => setTimeout(resolve, 900));
    return [
      {
        id: 'v1',
        merchant: 'Emirates Airlines',
        category: 'Travel & Tourism',
        date: '2023-12-12T00:00:00Z',
        amount: -1240.00,
        variance: 400
      },
      {
        id: 'v2',
        merchant: 'Apple Store Retail',
        category: 'Electronics',
        date: '2023-12-08T00:00:00Z',
        amount: -2149.50,
        variance: -150
      }
    ];
  }
};
