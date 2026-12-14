import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  glass = false 
}) => {
  const baseStyles = 'bg-ui-surface rounded-wolf-lg shadow-wolf-md border border-wolfapp-blue-100 overflow-hidden';
  const glassStyles = glass ? 'wolf-glass' : '';

  return (
    <div className={`${baseStyles} ${glassStyles} ${className}`}>
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`px-card-p py-4 border-b border-wolfapp-blue-50 ${className}`}>
    {children}
  </div>
);

export const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`p-card-p ${className}`}>
    {children}
  </div>
);

export const CardFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`px-card-p py-4 bg-wolfapp-blue-50/50 border-t border-wolfapp-blue-50 ${className}`}>
    {children}
  </div>
);
