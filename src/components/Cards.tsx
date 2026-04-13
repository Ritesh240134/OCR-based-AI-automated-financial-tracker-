import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const GlassCard: React.FC<CardProps> = ({ children, className = '', onClick }) => (
  <div 
    className={`glass rounded-2xl p-6 transition-all duration-300 ${className} ${onClick ? 'cursor-pointer hover:border-accent/20 hover:shadow-glow' : ''}`}
    onClick={onClick}
  >
    {children}
  </div>
);

export const SolidCard: React.FC<CardProps> = ({ children, className = '', onClick }) => (
  <div 
    className={`bg-bg-card border border-border rounded-2xl p-6 transition-all duration-300 ${className} ${onClick ? 'cursor-pointer hover:border-border-subtle hover:bg-bg-elevated' : ''}`}
    onClick={onClick}
  >
    {children}
  </div>
);

export const AccentCard: React.FC<CardProps> = ({ children, className = '', onClick }) => (
  <div 
    className={`glass-accent rounded-2xl p-6 transition-all duration-300 ${className} ${onClick ? 'cursor-pointer hover:shadow-glow' : ''}`}
    onClick={onClick}
  >
    {children}
  </div>
);

export const ItemRow: React.FC<CardProps> = ({ children, className = '', onClick }) => (
  <div 
    className={`flex items-center justify-between px-4 py-4 rounded-xl transition-all duration-200 border border-transparent ${className} ${onClick ? 'cursor-pointer' : ''} hover:bg-bg-hover hover:border-border`}
    onClick={onClick}
  >
    {children}
  </div>
);
