import React from 'react';
import { Typography } from '../core/Typography';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { label: string; value: string | number }[];
  error?: string;
  helperText?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, error, helperText, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="text-sm font-medium text-wolfapp-blue-700" htmlFor={props.id}>
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={`
              flex h-10 w-full appearance-none rounded-wolf-md border border-wolfapp-blue-200 bg-white px-3 py-2 text-sm 
              ring-offset-white focus-visible:outline-none focus-visible:ring-2 
              focus-visible:ring-wolfapp-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed 
              disabled:opacity-50 transition-all duration-200
              ${error ? 'border-red-500 focus-visible:ring-red-500' : ''}
              ${className}
            `}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-wolfapp-blue-400">
            <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
              <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
            </svg>
          </div>
        </div>
        {error && (
          <Typography variant="caption" className="text-red-500">
            {error}
          </Typography>
        )}
        {helperText && !error && (
          <Typography variant="caption" className="text-wolfapp-blue-400">
            {helperText}
          </Typography>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
