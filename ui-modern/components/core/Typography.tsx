import React from 'react';

interface TypographyProps {
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'label' | 'caption';
  children: React.ReactNode;
  className?: string;
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
}

export const Typography: React.FC<TypographyProps> = ({ 
  variant = 'p', 
  children, 
  className = '',
  weight = 'normal'
}) => {
  const baseStyles = 'm-0';
  
  const weightMap = {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold'
  };

  const variantStyles = {
    h1: 'text-xl font-bold tracking-tight sm:text-2xl',
    h2: 'text-lg font-semibold sm:text-xl',
    h3: 'text-base font-semibold sm:text-lg',
    h4: 'text-sm font-semibold sm:text-base',
    p: 'text-base leading-relaxed',
    label: 'text-sm font-medium text-wolfapp-blue-700',
    caption: 'text-xs text-wolfapp-blue-500'
  };

  const Tag = variant === 'label' || variant === 'caption' ? 'span' : variant === 'p' ? 'p' : variant;

  return (
    <Tag className={`${baseStyles} ${variantStyles[variant]} ${weightMap[weight]} ${className}`}>
      {children}
    </Tag>
  );
};
