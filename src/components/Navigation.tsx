import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ScanLine, PieChart, User, Command } from 'lucide-react';

interface NavigationProps {
  onOpenCommandPalette?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ onOpenCommandPalette }) => {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-bg-card/80 backdrop-blur-xl border-r border-border z-50 hidden md:flex flex-col overflow-hidden">
      {/* Top reflection */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-accent/[0.04] to-transparent pointer-events-none" />
      
      <div className="p-6 flex items-center gap-3 border-b border-border relative">
         <div className="bg-cyber-gradient p-2.5 rounded-xl shadow-glow">
           <ScanLine size={20} className="text-white" />
         </div>
         <span className="font-manrope font-bold text-lg tracking-tight text-text-primary">Equity Reserve</span>
      </div>
      <div className="flex-1 px-3 py-6 space-y-1 relative">
        <NavItem to="/" icon={<Home size={20} />} label="Dashboard" />
        <NavItem to="/analytics" icon={<PieChart size={20} />} label="Analytics" />
        <NavItem to="/scan" icon={<ScanLine size={20} />} label="Scan Receipt" />
        <NavItem to="/profile" icon={<User size={20} />} label="Settings" />
        
        {/* Ambient glow */}
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-40 h-40 bg-accent/[0.06] rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-32 left-1/4 w-24 h-24 bg-accent-cyan/[0.04] rounded-full blur-[60px] pointer-events-none" />
      </div>

      {/* Quick Search Hint */}
      {onOpenCommandPalette && (
        <button
          onClick={onOpenCommandPalette}
          className="mx-3 mb-3 p-3 rounded-xl border border-border bg-bg-elevated/50 hover:bg-bg-hover hover:border-border-subtle transition-all group flex items-center gap-3"
        >
          <Command size={14} className="text-text-muted group-hover:text-accent transition-colors" />
          <span className="text-xs font-inter text-text-muted group-hover:text-text-secondary transition-colors flex-1 text-left">Quick Search</span>
          <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 bg-bg-card border border-border rounded text-[10px] font-inter text-text-muted">
            Ctrl+K
          </kbd>
        </button>
      )}

      <div className="p-4 mx-3 mb-3 rounded-xl glass-accent relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
        <p className="text-xs text-accent-glow font-medium mb-1">AI-Powered</p>
        <p className="text-[11px] text-text-muted leading-relaxed">OCR scanning with 98.4% accuracy</p>
      </div>
    </aside>
  );
};

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const NavItem: React.FC<NavItemProps> = ({ to, icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-inter text-sm font-medium ${
        isActive 
          ? 'bg-accent/[0.08] text-accent-glow border border-accent/15 shadow-glow' 
          : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
      }`
    }
  >
    {icon}
    <span>{label}</span>
  </NavLink>
);

