import React from 'react';

interface TextProps {
  children: React.ReactNode;
  className?: string;
}

export const DisplayLg: React.FC<TextProps> = ({ children, className = '' }) => (
  <h1 className={`font-manrope text-5xl md:text-6xl font-extrabold tracking-tight text-text-primary ${className}`}>
    {children}
  </h1>
);

export const HeadlineSm: React.FC<TextProps> = ({ children, className = '' }) => (
  <h2 className={`font-manrope text-xl font-bold text-text-primary ${className}`}>
    {children}
  </h2>
);

export const TitleMd: React.FC<TextProps> = ({ children, className = '' }) => (
  <h3 className={`font-inter text-base font-semibold text-text-primary ${className}`}>
    {children}
  </h3>
);

export const BodyMd: React.FC<TextProps> = ({ children, className = '' }) => (
  <p className={`font-inter text-sm text-text-secondary leading-relaxed ${className}`}>
    {children}
  </p>
);

export const LabelSm: React.FC<TextProps> = ({ children, className = '' }) => (
  <span className={`font-inter text-xs text-text-muted font-medium tracking-wider uppercase ${className}`}>
    {children}
  </span>
);
