import React from 'react';
import { Typography } from '../core';

interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  title, 
  message, 
  icon, 
  className = '' 
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center bg-gray-50/50 border border-dashed border-gray-200 rounded-wolf-lg ${className}`}>
      {icon && <div className="mb-4 text-gray-400">{icon}</div>}
      {!icon && (
        <div className="mb-4 text-gray-300">
           <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
          </svg>
        </div>
      )}
      <Typography variant="h4" className="mb-1 text-gray-600">{title}</Typography>
      {message && <Typography variant="p" className="text-sm text-gray-400">{message}</Typography>}
    </div>
  );
};
