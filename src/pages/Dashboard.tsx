import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HeadlineSm, TitleMd, BodyMd, LabelSm } from '../components/Typography';
import { GlassCard, SolidCard, ItemRow } from '../components/Cards';
import { transactionService, WeeklySpending, AccountSummary, BudgetCategory } from '../services/transactionService';
import { analyticsService } from '../services/analyticsService';
import { Transaction, CategoryBreakdown, Insight } from '../types';
import { useCountUp } from '../hooks/useCountUp';
import {
  AlertTriangle, Camera, TrendingUp, TrendingDown,
  Wallet, ArrowUpRight, PiggyBank, BarChart3,
  Lightbulb, ShieldAlert, ChevronRight, Sparkles, Clock
} from 'lucide-react';

// --- Helper: Time-of-day greeting ---
const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const formatCurrency = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// --- Mini Sparkline SVG ---
const Sparkline = ({ data, color }: { data: number[]; color: string }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 64, h = 24;
  const points = data.map((v, i) =>
    `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`
  ).join(' ');
  return (
    <svg width={w} height={h} className="sparkline-glow" style={{ color }}>
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

// --- Stat Card ---
interface StatCardProps {
  label: string;
  rawValue: number;
  prefix?: string;
  trend: number;
  icon: React.ReactNode;
  sparkData: number[];
  color: string;
  delay: number;
}

const StatCard = ({ label, rawValue, prefix = '$', trend, icon, sparkData, color, delay }: StatCardProps) => {
  const { display } = useCountUp({ end: rawValue, duration: 1800, decimals: 2, prefix, delay: delay * 1000 + 200 });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: 'easeOut' }}
      className="stat-card reflect bg-bg-card border border-border rounded-2xl p-5 group"
    >
      <div className="absolute top-0 right-0 w-28 h-28 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity duration-700" style={{ background: color }} />
      <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full blur-[45px] opacity-0 group-hover:opacity-60 transition-opacity duration-700" style={{ background: color }} />
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="p-2.5 rounded-xl border border-border bg-bg-elevated/80">
          {icon}
        </div>
        <Sparkline data={sparkData} color={color} />
      </div>
      <p className="text-text-muted text-xs font-inter font-medium uppercase tracking-wider mb-1 relative z-10">{label}</p>
      <p className="font-manrope text-2xl font-bold text-text-primary relative z-10 tabular-nums">{display}</p>
      <div className="flex items-center gap-1.5 mt-2 relative z-10">
        {trend >= 0 ? (
          <TrendingUp size={14} className="text-accent-emerald" />
        ) : (
          <TrendingDown size={14} className="text-accent-rose" />
        )}
        <span className={`text-xs font-inter font-semibold ${trend >= 0 ? 'text-accent-emerald' : 'text-accent-rose'}`}>
          {trend >= 0 ? '+' : ''}{trend}%
        </span>
        <span className="text-text-muted text-xs font-inter">vs last month</span>
      </div>
    </motion.div>
  );
};

// --- Insight Card ---
const InsightCard = ({ insight, index }: { insight: Insight; index: number }) => {
  const cfg = {
    positive: { icon: <Lightbulb size={16} />, bg: 'bg-accent-emerald/10', text: 'text-accent-emerald', border: 'border-accent-emerald/20' },
    negative: { icon: <ShieldAlert size={16} />, bg: 'bg-accent-amber/10', text: 'text-accent-amber', border: 'border-accent-amber/20' },
    alert: { icon: <AlertTriangle size={16} />, bg: 'bg-accent-rose/10', text: 'text-accent-rose', border: 'border-accent-rose/20' },
  }[insight.type];

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.6 + index * 0.1 }}
      className={`flex gap-3 p-3.5 rounded-xl border ${cfg.border} ${cfg.bg} transition-all hover:scale-[1.01]`}
    >
      <div className={`shrink-0 mt-0.5 ${cfg.text}`}>{cfg.icon}</div>
      <div className="min-w-0">
        <p className={`text-sm font-inter font-semibold ${cfg.text} mb-0.5`}>{insight.title}</p>
        <p className="text-xs font-inter text-text-muted leading-relaxed">{insight.description}</p>
      </div>
    </motion.div>
  );
};

// ======= MAIN DASHBOARD =======
export const Dashboard = () => {
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [weeklySpending, setWeeklySpending] = useState<WeeklySpending[]>([]);
  const [budgetCategories, setBudgetCategories] = useState<BudgetCategory[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [anomalies, setAnomalies] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      const [s, ws, bc, txs, a, cat, ins] = await Promise.all([
        transactionService.getAccountSummary(),
        transactionService.getWeeklySpending(),
        transactionService.getBudgetCategories(),
        transactionService.getRecentTransactions(6),
        transactionService.getAnomalies(),
        analyticsService.getCategoryBreakdown(),
        analyticsService.getInsights(),
      ]);
      setSummary(s);
      setWeeklySpending(ws);
      setBudgetCategories(bc);
      setTransactions(txs);
      setAnomalies(a);
      setCategories(cat);
      setInsights(ins);
      setLoading(false);
    };
    fetchAll();
  }, []);

  // --- Loading skeleton ---
  if (loading) {
    return (
      <div className="space-y-6">
        {/* Skeleton header */}
        <div className="flex items-end justify-between">
          <div className="space-y-3">
            <div className="h-4 w-32 bg-bg-elevated rounded-lg shimmer" />
            <div className="h-8 w-56 bg-bg-elevated rounded-lg shimmer" />
            <div className="h-3 w-44 bg-bg-elevated rounded-lg shimmer" />
          </div>
          <div className="h-12 w-36 bg-bg-elevated rounded-xl shimmer" />
        </div>
        {/* Skeleton stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-bg-card border border-border rounded-2xl p-5 space-y-3 shimmer">
              <div className="flex justify-between">
                <div className="w-10 h-10 bg-bg-elevated rounded-xl" />
                <div className="w-16 h-6 bg-bg-elevated rounded" />
              </div>
              <div className="h-3 w-20 bg-bg-elevated rounded" />
              <div className="h-7 w-28 bg-bg-elevated rounded" />
              <div className="h-3 w-24 bg-bg-elevated rounded" />
            </div>
          ))}
        </div>
        {/* Skeleton charts */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 bg-bg-card border border-border rounded-2xl p-6 h-72 shimmer" />
          <div className="lg:col-span-2 bg-bg-card border border-border rounded-2xl p-6 h-72 shimmer" />
        </div>
      </div>
    );
  }

  const categoryIcons: Record<string, string> = {
    Electronics: '🖥️', Dining: '🍽️', Transport: '🚗',
    Housing: '🏠', Groceries: '🛒', Other: '📦',
  };

  const maxWeekly = Math.max(...weeklySpending.map(d => d.amount));
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      {/* ===== HEADER ===== */}
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-accent-emerald status-dot" />
            <span className="text-accent-emerald text-xs font-inter font-medium">All systems operational</span>
          </div>
          <h1 className="font-manrope text-3xl md:text-4xl font-extrabold tracking-tight text-text-primary">
            {getGreeting()} 👋
          </h1>
          <div className="flex items-center gap-2 mt-2">
            <Clock size={14} className="text-text-muted" />
            <p className="text-text-muted text-sm font-inter">{dateStr}</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.5 }} className="flex items-center gap-3">
          <Link to="/analytics" className="glass px-5 py-3 rounded-xl flex items-center gap-2.5 hover:border-border-subtle transition-all group">
            <BarChart3 className="text-text-secondary group-hover:text-accent-glow transition-colors" size={18} />
            <span className="text-text-secondary group-hover:text-text-primary font-inter font-medium text-sm transition-colors">Analytics</span>
          </Link>
          <Link to="/scan" className="bg-accent-gradient px-5 py-3 rounded-xl flex items-center gap-2.5 shadow-glow hover:shadow-glow-lg transition-all group">
            <Camera className="text-white group-hover:scale-110 transition-transform" size={18} />
            <span className="text-white font-inter font-semibold text-sm">Scan Receipt</span>
          </Link>
        </motion.div>
      </header>

      {/* ===== ANOMALY BANNER ===== */}
      {anomalies.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-4 p-4 rounded-2xl border border-accent-rose/20 bg-accent-rose/5 backdrop-blur-sm"
        >
          <div className="p-2.5 bg-accent-rose/10 rounded-xl shrink-0">
            <AlertTriangle className="text-accent-rose" size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-inter font-semibold text-accent-rose">Anomaly Detected</p>
            <p className="text-xs font-inter text-accent-rose/70 mt-0.5">
              Unusual ${Math.abs(anomalies[0].amount)} {anomalies[0].category} charge at {anomalies[0].merchant} — 40% above your average
            </p>
          </div>
          <button className="shrink-0 text-accent-rose hover:text-white transition-colors p-2 rounded-lg hover:bg-accent-rose/20">
            <ChevronRight size={18} />
          </button>
        </motion.div>
      )}

      {/* ===== STAT CARDS ===== */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Spent"
            rawValue={summary.totalSpent}
            trend={summary.totalSpentTrend}
            icon={<Wallet size={18} className="text-accent-glow" />}
            sparkData={[480, 620, 410, 780, 550, 890, 720]}
            color="#0ea5e9"
            delay={0.1}
          />
          <StatCard
            label="Income"
            rawValue={summary.income}
            trend={summary.incomeTrend}
            icon={<ArrowUpRight size={18} className="text-accent-cyan" />}
            sparkData={[1200, 1350, 1280, 1400, 1500, 1420, 1520]}
            color="#2dd4bf"
            delay={0.18}
          />
          <StatCard
            label="Savings"
            rawValue={summary.savings}
            trend={summary.savingsTrend}
            icon={<PiggyBank size={18} className="text-accent-emerald" />}
            sparkData={[300, 420, 380, 500, 470, 550, 610]}
            color="#34d399"
            delay={0.26}
          />
          <StatCard
            label="Investments"
            rawValue={summary.investments}
            trend={summary.investmentsTrend}
            icon={<TrendingUp size={18} className="text-accent-amber" />}
            sparkData={[3200, 3400, 3100, 3600, 3500, 3800, 3900]}
            color="#f59e0b"
            delay={0.34}
          />
        </div>
      )}

      {/* ===== SPENDING CHART + BUDGET ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Spending Activity Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="lg:col-span-3"
        >
          <GlassCard>
            <div className="flex items-center justify-between mb-6">
              <div>
                <HeadlineSm>Spending Activity</HeadlineSm>
                <p className="text-text-muted text-xs font-inter mt-1">Last 7 days</p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-elevated border border-border">
                <div className="w-2 h-2 rounded-full bg-accent" />
                <span className="text-xs font-inter text-text-muted">Daily Spend</span>
              </div>
            </div>
            <div className="flex items-end gap-3 h-44">
              {weeklySpending.map((d, i) => {
                const pct = (d.amount / maxWeekly) * 100;
                const isHighest = d.amount === maxWeekly;
                return (
                  <div key={d.day} className="flex-1 flex flex-col items-center gap-2 group">
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 + i * 0.06 }}
                      className="text-[10px] font-inter font-semibold text-text-muted opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      {d.label}
                    </motion.div>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${pct}%` }}
                      transition={{ delay: 0.45 + i * 0.08, duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
                      className={`w-full rounded-xl chart-bar cursor-pointer ${
                        isHighest
                          ? 'bg-cyber-gradient shadow-glow'
                          : 'bg-bg-elevated hover:bg-accent/20'
                      }`}
                      style={{ minHeight: 8 }}
                    />
                    <span className="text-[10px] font-inter font-medium text-text-muted">{d.day}</span>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </motion.div>

        {/* Budget Tracker */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <GlassCard className="h-full">
            <div className="flex items-center justify-between mb-5">
              <HeadlineSm>Budget Tracker</HeadlineSm>
              <LabelSm className="text-accent cursor-pointer hover:text-accent-glow transition-colors">Edit</LabelSm>
            </div>
            <div className="space-y-4">
              {budgetCategories.map((bc, i) => {
                const pct = Math.round((bc.spent / bc.limit) * 100);
                const isOver = pct > 90;
                return (
                  <motion.div
                    key={bc.name}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.08 }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{bc.icon}</span>
                        <span className="text-xs font-inter font-medium text-text-secondary">{bc.name}</span>
                      </div>
                      <span className={`text-xs font-inter font-semibold ${isOver ? 'text-accent-rose' : 'text-text-muted'}`}>
                        ${bc.spent.toLocaleString()} / ${bc.limit.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-bg-elevated rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(pct, 100)}%` }}
                        transition={{ delay: 0.6 + i * 0.1, duration: 0.8, ease: 'easeOut' }}
                        className="h-full rounded-full budget-bar"
                        style={{ background: isOver ? '#f43f5e' : bc.color }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* ===== CATEGORIES + INSIGHTS ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Category Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-3"
        >
          <GlassCard>
            <div className="flex items-center justify-between mb-6">
              <HeadlineSm>Category Breakdown</HeadlineSm>
              <Link to="/analytics" className="flex items-center gap-1 text-accent text-xs font-inter font-medium hover:text-accent-glow transition-colors">
                Details <ChevronRight size={14} />
              </Link>
            </div>
            <div className="space-y-3.5">
              {categories.map((cat, i) => (
                <motion.div
                  key={cat.category}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 + i * 0.08 }}
                  className="flex items-center gap-4 group"
                >
                  <div
                    className="w-3 h-3 rounded-full shrink-0 ring-2 ring-offset-2 ring-offset-bg-card"
                    style={{ background: cat.colorHex, ringColor: cat.colorHex }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-inter font-medium text-text-primary">{cat.category}</span>
                      <span className="text-sm font-manrope font-bold text-text-primary">${cat.amount.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 w-full bg-bg-elevated rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${cat.percentage}%` }}
                        transition={{ delay: 0.6 + i * 0.1, duration: 0.8, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ background: cat.colorHex }}
                      />
                    </div>
                  </div>
                  <span className="text-xs font-inter font-semibold text-text-muted w-10 text-right">{cat.percentage}%</span>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* AI Insights */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="lg:col-span-2"
        >
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles size={18} className="text-accent-glow" />
              <HeadlineSm>AI Insights</HeadlineSm>
            </div>
            <div className="space-y-3">
              {insights.map((ins, i) => (
                <InsightCard key={ins.id} insight={ins} index={i} />
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* ===== RECENT TRANSACTIONS ===== */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="flex items-center justify-between mb-4">
          <HeadlineSm>Recent Transactions</HeadlineSm>
          <LabelSm className="text-accent cursor-pointer hover:text-accent-glow transition-colors flex items-center gap-1">
            View All <ChevronRight size={12} />
          </LabelSm>
        </div>
        <SolidCard className="p-2 space-y-0.5">
          {transactions.map((tx, i) => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.65 + i * 0.06 }}
            >
              <ItemRow>
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-bg-elevated border border-border flex items-center justify-center text-lg">
                    {categoryIcons[tx.category] || '📦'}
                  </div>
                  <div>
                    <TitleMd>{tx.merchant}</TitleMd>
                    <LabelSm>{tx.category} • {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</LabelSm>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-manrope font-bold text-base text-accent-rose block">
                    -${Math.abs(tx.amount).toFixed(2)}
                  </span>
                  {tx.isAnomaly && (
                    <span className="text-[10px] font-inter font-semibold text-accent-rose/60 flex items-center justify-end gap-1 mt-0.5">
                      <AlertTriangle size={10} /> Flagged
                    </span>
                  )}
                </div>
              </ItemRow>
            </motion.div>
          ))}
        </SolidCard>
      </motion.div>

      {/* ===== FOOTER NOTE ===== */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="h-px w-full section-divider"
      />
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.95 }}
        className="text-center text-[11px] font-inter text-text-muted/50 pb-4"
      >
        Equity Reserve • AI-Powered Financial Intelligence • Data refreshed {new Date().toLocaleTimeString()}
      </motion.p>
    </motion.div>
  );
};
