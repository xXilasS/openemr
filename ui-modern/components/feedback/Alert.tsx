import React from 'react';
import { Typography } from '../core';

interface AlertProps {
  title?: string;
  children: React.ReactNode;
  variant?: 'info' | 'success' | 'warning' | 'danger';
  className?: string;
}

export const Alert: React.FC<AlertProps> = ({ 
  title, 
  children, 
  variant = 'info', 
  className = '' 
}) => {
  const variantStyles = {
    info: 'bg-cyan-50 border-cyan-200 text-cyan-800',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    danger: 'bg-red-50 border-red-200 text-red-800'
  };

  return (
    <div className={`p-4 border rounded-wolf-md ${variantStyles[variant]} ${className}`}>
      <div className="flex">
        <div className="flex-shrink-0">
          {/* Default icon based on variant could go here */}
        </div>
        <div className="ml-3">
          {title && (
            <Typography variant="h4" className="mb-1" weight="semibold">
              {title}
            </Typography>
          )}
          <Typography variant="p" className="text-sm">
            {children}
          </Typography>
        </div>
      </div>
    </div>
  );
};
