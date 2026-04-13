import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  children: React.ReactNode;
  className?: string;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  children, 
  className = '', 
  fullWidth = false,
  ...props 
}) => {
  const base = "flex justify-center items-center gap-2 py-3 px-6 rounded-xl font-inter font-semibold text-sm transition-all duration-300 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";
  const w = fullWidth ? "w-full" : "w-auto";
  
  const styles = {
    primary: "bg-accent-gradient text-white shadow-glow hover:shadow-glow-lg hover:brightness-110",
    secondary: "bg-accent-emerald text-white hover:brightness-110 shadow-sm",
    ghost: "bg-transparent text-text-secondary border border-border hover:bg-bg-hover hover:text-text-primary hover:border-border-subtle",
    danger: "bg-accent-rose/10 text-accent-rose border border-accent-rose/20 hover:bg-accent-rose/20",
  };

  return (
    <button className={`${base} ${w} ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};
