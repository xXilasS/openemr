import React from 'react';
import { Typography } from '../core/Typography';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        <label className="flex items-center gap-2 cursor-pointer group">
          <input
            type="checkbox"
            ref={ref}
            className={`
              h-4 w-4 rounded border-wolfapp-blue-200 text-wolfapp-blue-600 
              focus:ring-wolfapp-blue-500 focus:ring-offset-0 
              transition-colors duration-200
              ${className}
            `}
            {...props}
          />
          <Typography variant="p" className="text-sm font-medium text-wolfapp-blue-700 group-hover:text-wolfapp-blue-900 transition-colors">
            {label}
          </Typography>
        </label>
        {error && (
          <Typography variant="caption" className="text-red-500">
            {error}
          </Typography>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
