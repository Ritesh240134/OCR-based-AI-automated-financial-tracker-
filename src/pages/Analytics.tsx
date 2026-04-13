import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DisplayLg, HeadlineSm, TitleMd, BodyMd, LabelSm } from '../components/Typography';
import { GlassCard, SolidCard } from '../components/Cards';
import { DonutChart } from '../components/DonutChart';
import { analyticsService } from '../services/analyticsService';
import { CategoryBreakdown, Insight, Transaction } from '../types';
import { TrendingUp, TrendingDown, Lightbulb, Zap } from 'lucide-react';

export const Analytics: React.FC = () => {
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [variances, setVariances] = useState<(Transaction & { variance: number })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      const [cats, ins, vars] = await Promise.all([
        analyticsService.getCategoryBreakdown(),
        analyticsService.getInsights(),
        analyticsService.getSignificantVariances()
      ]);
      setCategories(cats);
      setInsights(ins);
      setVariances(vars);
      setLoading(false);
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-text-muted text-sm font-inter">Generating Intelligence...</p>
        </div>
      </div>
    );
  }

  const donutData = categories.map(c => ({
    label: c.category,
    value: c.amount,
    color: c.colorHex,
    percentage: c.percentage,
  }));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10 pb-10">
      <header>
        <DisplayLg><span className="text-gradient">Financial Intelligence</span></DisplayLg>
        <BodyMd className="mt-2 text-base">Detailed breakdown of your capital flow and spending habits.</BodyMd>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Donut Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <GlassCard>
            <HeadlineSm className="mb-6">Expense Distribution</HeadlineSm>
            <DonutChart data={donutData} />
          </GlassCard>
        </motion.div>

        {/* Insights */}
        <div className="space-y-4">
          <HeadlineSm>Strategic Insights</HeadlineSm>
          {insights.map((insight, i) => (
            <motion.div key={insight.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <SolidCard className="flex gap-4 items-start hover:border-accent/20">
                <div className={`p-2.5 rounded-xl shrink-0 ${insight.type === 'positive' ? 'bg-accent-emerald/10' : 'bg-accent-rose/10'}`}>
                  {insight.type === 'positive' ? <Lightbulb className="text-accent-emerald" size={20} /> : <Zap className="text-accent-rose" size={20} />}
                </div>
                <div>
                  <TitleMd className="mb-1">{insight.title}</TitleMd>
                  <BodyMd>{insight.description}</BodyMd>
                </div>
              </SolidCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Category Bars — still shown below for detail */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <GlassCard>
          <HeadlineSm className="mb-6">Category Breakdown</HeadlineSm>
          <div className="space-y-5">
            {categories.map((c, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between items-end">
                  <TitleMd>{c.category}</TitleMd>
                  <span className="text-sm font-inter font-semibold text-text-secondary">${c.amount.toLocaleString()}</span>
                </div>
                <div className="h-2.5 w-full bg-bg-elevated rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${c.percentage}%` }}
                    transition={{ delay: 0.4 + i * 0.12, duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: c.colorHex }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </motion.div>

      {/* Variances */}
      <section>
        <HeadlineSm className="mb-4">Significant Variances</HeadlineSm>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {variances.map(v => (
            <GlassCard key={v.id}>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <TitleMd>{v.merchant}</TitleMd>
                  <LabelSm>{new Date(v.date).toLocaleDateString()} • {v.category}</LabelSm>
                </div>
                <span className="font-manrope font-bold text-lg text-text-primary">${Math.abs(v.amount).toFixed(2)}</span>
              </div>
              <div className={`flex items-center gap-2 pt-3 border-t border-border ${v.variance > 0 ? 'text-accent-rose' : 'text-accent-emerald'}`}>
                {v.variance > 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                <span className="font-inter font-semibold text-sm">{v.variance > 0 ? '+' : ''}${Math.abs(v.variance)} Budget Variance</span>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>
    </motion.div>
  );
};
