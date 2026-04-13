import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Home, PieChart, ScanLine, User, Plus,
  Download, ArrowRight, Command, CornerDownLeft
} from 'lucide-react';

interface PaletteItem {
  id: string;
  label: string;
  group: string;
  icon: React.ReactNode;
  action: () => void;
  keywords?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const items: PaletteItem[] = [
    // Navigation
    { id: 'nav-dash', label: 'Dashboard', group: 'Navigation', icon: <Home size={16} />, action: () => { navigate('/'); onClose(); }, keywords: 'home overview' },
    { id: 'nav-analytics', label: 'Analytics', group: 'Navigation', icon: <PieChart size={16} />, action: () => { navigate('/analytics'); onClose(); }, keywords: 'charts insights data' },
    { id: 'nav-scan', label: 'Scan Receipt', group: 'Navigation', icon: <ScanLine size={16} />, action: () => { navigate('/scan'); onClose(); }, keywords: 'upload ocr camera' },
    { id: 'nav-profile', label: 'Settings & Profile', group: 'Navigation', icon: <User size={16} />, action: () => { navigate('/profile'); onClose(); }, keywords: 'account preferences' },
    // Quick Actions
    { id: 'act-add', label: 'Add Transaction', group: 'Quick Actions', icon: <Plus size={16} />, action: () => { navigate('/scan'); onClose(); }, keywords: 'new expense create' },
    { id: 'act-export', label: 'Export Data (CSV)', group: 'Quick Actions', icon: <Download size={16} />, action: () => { alert('Export coming soon!'); onClose(); }, keywords: 'download report' },
  ];

  const filtered = query.trim()
    ? items.filter(item => {
        const q = query.toLowerCase();
        return (
          item.label.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          (item.keywords && item.keywords.toLowerCase().includes(q))
        );
      })
    : items;

  // Group filtered results
  const groups = filtered.reduce<Record<string, PaletteItem[]>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  const flatFiltered = Object.values(groups).flat();

  // Reset active on query change
  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  // Focus input when opening
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Scroll active item into view
  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.querySelector(`[data-idx="${activeIdx}"]`);
      activeEl?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIdx]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx(prev => Math.min(prev + 1, flatFiltered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && flatFiltered[activeIdx]) {
      e.preventDefault();
      flatFiltered[activeIdx].action();
    } else if (e.key === 'Escape') {
      onClose();
    }
  }, [flatFiltered, activeIdx, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
            onClick={onClose}
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-[18%] left-1/2 -translate-x-1/2 w-full max-w-xl z-[101]"
          >
            <div className="bg-bg-card border border-border rounded-2xl shadow-elevated overflow-hidden">
              {/* Search input */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
                <Search size={18} className="text-text-muted shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search commands, pages, actions..."
                  className="flex-1 bg-transparent text-text-primary text-sm font-inter placeholder:text-text-muted/50 focus:outline-none"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <kbd className="hidden sm:flex items-center gap-1 px-2 py-1 bg-bg-elevated border border-border rounded-lg text-text-muted text-[10px] font-inter font-medium">
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div ref={listRef} className="max-h-80 overflow-y-auto py-2 cmd-scrollbar">
                {flatFiltered.length === 0 && (
                  <div className="px-5 py-8 text-center">
                    <p className="text-text-muted text-sm font-inter">No results for "{query}"</p>
                  </div>
                )}

                {Object.entries(groups).map(([group, groupItems]) => (
                  <div key={group}>
                    <p className="px-5 py-2 text-[10px] font-inter font-semibold text-text-muted uppercase tracking-widest">
                      {group}
                    </p>
                    {groupItems.map(item => {
                      const idx = flatFiltered.indexOf(item);
                      const isActive = idx === activeIdx;
                      return (
                        <button
                          key={item.id}
                          data-idx={idx}
                          className={`w-full flex items-center gap-3 px-5 py-2.5 transition-colors duration-100 ${
                            isActive
                              ? 'bg-accent/10 text-accent-glow'
                              : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                          }`}
                          onClick={item.action}
                          onMouseEnter={() => setActiveIdx(idx)}
                        >
                          <span className={isActive ? 'text-accent' : 'text-text-muted'}>
                            {item.icon}
                          </span>
                          <span className="flex-1 text-left text-sm font-inter font-medium">
                            {item.label}
                          </span>
                          {isActive && (
                            <span className="flex items-center gap-1 text-accent/60">
                              <ArrowRight size={14} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Footer hints */}
              <div className="flex items-center gap-4 px-5 py-3 border-t border-border bg-bg-elevated/50">
                <div className="flex items-center gap-1.5 text-text-muted text-[10px] font-inter">
                  <kbd className="px-1.5 py-0.5 bg-bg-card border border-border rounded text-[10px]">↑↓</kbd>
                  <span>Navigate</span>
                </div>
                <div className="flex items-center gap-1.5 text-text-muted text-[10px] font-inter">
                  <CornerDownLeft size={10} />
                  <span>Select</span>
                </div>
                <div className="flex items-center gap-1.5 text-text-muted text-[10px] font-inter">
                  <kbd className="px-1.5 py-0.5 bg-bg-card border border-border rounded text-[10px]">ESC</kbd>
                  <span>Close</span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Global keyboard listener hook
export const useCommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return { isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false) };
};
