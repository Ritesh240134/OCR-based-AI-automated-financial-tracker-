import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { DisplayLg, HeadlineSm, TitleMd, BodyMd, LabelSm } from '../components/Typography';
import { GlassCard, SolidCard } from '../components/Cards';
import { Button } from '../components/Buttons';
import { Confetti } from '../components/Confetti';
import { transactionService } from '../services/transactionService';
import { OCRResult, TransactionCategory } from '../types';
import { CheckCircle2, ChevronLeft, ShieldCheck, Sparkles, FileImage, Plus, Trash2 } from 'lucide-react';

const inputClass = "w-full bg-bg-elevated border border-border rounded-xl px-4 py-3 text-text-primary font-inter text-sm focus:outline-none focus:border-accent focus:shadow-glow transition-all placeholder:text-text-muted";
const labelClass = "block text-xs text-text-muted font-medium tracking-wider uppercase mb-2 font-inter";

const categories: TransactionCategory[] = ['Dining', 'Electronics', 'Transport', 'Housing', 'Groceries', 'Travel & Tourism', 'Other'];

export const ExpenseReview: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [fireConfetti, setFireConfetti] = useState(false);

  const ocrResult: OCRResult | undefined = location.state?.ocrResult;

  // Determine if OCR actually extracted useful data
  const hasExtractedData = ocrResult && ocrResult.merchant && ocrResult.merchant.trim() !== '';

  // Editable form state (seeded from OCR if available, blank otherwise)
  const [merchant, setMerchant] = useState(ocrResult?.merchant || '');
  const [date, setDate] = useState(ocrResult?.date ? new Date(ocrResult.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<TransactionCategory>(hasExtractedData ? 'Dining' : 'Other');
  const [total, setTotal] = useState(ocrResult?.total?.toString() || '');
  const [items, setItems] = useState(ocrResult?.items || []);

  if (!ocrResult) {
    return (
      <div className="flex items-center justify-center h-[60vh] flex-col gap-4">
        <TitleMd className="text-accent-rose">No Scanned Data Found</TitleMd>
        <Button onClick={() => navigate('/scan')}>Return to Scanner</Button>
      </div>
    );
  }

  const handleConfirm = async () => {
    if (!merchant.trim()) {
      alert('Please enter a merchant name.');
      return;
    }
    if (!total || parseFloat(total) <= 0) {
      alert('Please enter a valid total amount.');
      return;
    }

    setIsSaving(true);
    await transactionService.addTransaction({
      merchant: merchant.trim(),
      category,
      date: new Date(date).toISOString(),
      amount: -parseFloat(total),
    });
    setSaved(true);
    setIsSaving(false);
    setFireConfetti(true);
    setTimeout(() => navigate('/'), 2000);
  };

  const addItem = () => {
    setItems([...items, { name: '', price: 0 }]);
  };

  const removeItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const updateItem = (idx: number, field: 'name' | 'price', value: string) => {
    const updated = [...items];
    if (field === 'name') updated[idx].name = value;
    else updated[idx].price = parseFloat(value) || 0;
    setItems(updated);
  };

  // Auto-sum items into total
  const recalcTotal = () => {
    if (items.length > 0) {
      const sum = items.reduce((acc, item) => acc + item.price, 0);
      setTotal(sum.toFixed(2));
    }
  };

  if (saved) {
    return (
      <>
        <Confetti fire={fireConfetti} />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center justify-center h-[60vh]">
          <GlassCard className="text-center max-w-md space-y-4">
            <div className="mx-auto w-20 h-20 bg-accent-emerald/10 rounded-full flex items-center justify-center">
              <CheckCircle2 size={40} className="text-accent-emerald" />
            </div>
            <HeadlineSm>Transaction Committed</HeadlineSm>
            <BodyMd>Redirecting to dashboard...</BodyMd>
          </GlassCard>
        </motion.div>
      </>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* Header */}
      <header className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-text-secondary hover:text-text-primary px-4 py-2 rounded-xl border border-border hover:border-accent/20 transition-all">
          <ChevronLeft size={18} /> Back
        </button>
        {hasExtractedData && ocrResult.confidence > 0 && (
          <div className="flex items-center gap-2 text-accent-emerald px-4 py-2 bg-accent-emerald/10 rounded-full border border-accent-emerald/20">
            <ShieldCheck size={16} />
            <span className="text-xs font-semibold font-inter">OCR Accuracy: {(ocrResult.confidence * 100).toFixed(1)}%</span>
          </div>
        )}
      </header>

      <div>
        <DisplayLg><span className="text-gradient">{hasExtractedData ? 'Review Expense' : 'Enter Expense'}</span></DisplayLg>
        <BodyMd className="mt-2 text-base">
          {hasExtractedData 
            ? 'Confirm the extracted data before committing to your ledger.'
            : 'No data could be extracted from the image. Please enter the details manually.'}
        </BodyMd>
        {ocrResult.fileName && (
          <div className="flex items-center gap-2 mt-3 text-text-muted text-xs">
            <FileImage size={14} /> Uploaded: {ocrResult.fileName}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Left: Form (3 cols) */}
        <GlassCard className="md:col-span-3 space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-accent/5 rounded-bl-[100px] pointer-events-none" />

          {/* Merchant */}
          <div>
            <label className={labelClass}>Merchant</label>
            <input
              type="text"
              className={inputClass}
              placeholder="e.g. Starbucks, Amazon, Shell Gas"
              value={merchant}
              onChange={e => setMerchant(e.target.value)}
            />
          </div>

          {/* Date & Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Date</label>
              <input
                type="date"
                className={inputClass}
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <select
                className={inputClass}
                value={category}
                onChange={e => setCategory(e.target.value as TransactionCategory)}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Line Items */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className={labelClass + ' mb-0'}>Line Items (optional)</label>
              <button onClick={addItem} className="flex items-center gap-1 text-accent text-xs font-semibold hover:text-accent-glow transition-colors">
                <Plus size={14} /> Add Item
              </button>
            </div>
            {items.length === 0 ? (
              <p className="text-text-muted text-xs italic">No line items. Click "Add Item" or just enter the total.</p>
            ) : (
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <motion.div key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2 items-center">
                    <input
                      type="text"
                      className={inputClass + ' flex-1'}
                      placeholder="Item name"
                      value={item.name}
                      onChange={e => updateItem(idx, 'name', e.target.value)}
                    />
                    <input
                      type="number"
                      className={inputClass + ' w-28'}
                      placeholder="0.00"
                      value={item.price || ''}
                      onChange={e => updateItem(idx, 'price', e.target.value)}
                      onBlur={recalcTotal}
                      step="0.01"
                    />
                    <button onClick={() => removeItem(idx)} className="text-accent-rose/60 hover:text-accent-rose p-2 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </GlassCard>

        {/* Right: Total & Actions (2 cols) */}
        <div className="md:col-span-2 space-y-4">
          <SolidCard className="border-accent/20 text-center">
            <label className={labelClass + ' text-accent-glow'}>Total Amount</label>
            <div className="mt-2">
              <div className="flex items-center justify-center gap-1">
                <span className="text-3xl font-manrope font-extrabold text-text-muted">$</span>
                <input
                  type="number"
                  className="bg-transparent text-5xl font-manrope font-extrabold text-text-primary text-center w-48 focus:outline-none placeholder:text-text-muted/30"
                  placeholder="0.00"
                  value={total}
                  onChange={e => setTotal(e.target.value)}
                  step="0.01"
                />
              </div>
            </div>
          </SolidCard>

          <Button fullWidth onClick={handleConfirm} disabled={isSaving || !merchant.trim() || !total} className="py-4 text-base">
            <CheckCircle2 size={18} />
            {isSaving ? "Syncing..." : "Commit Transaction"}
          </Button>
          <Button variant="ghost" fullWidth onClick={() => navigate('/scan')} className="py-4">
            Re-scan Receipt
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
