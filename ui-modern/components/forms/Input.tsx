import React from 'react';
import { Typography } from '../core/Typography';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="text-sm font-medium text-wolfapp-blue-700" htmlFor={props.id}>
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`
            flex h-10 w-full rounded-wolf-md border border-wolfapp-blue-200 bg-white px-3 py-2 text-sm 
            ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium 
            placeholder:text-wolfapp-blue-400 focus-visible:outline-none focus-visible:ring-2 
            focus-visible:ring-wolfapp-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed 
            disabled:opacity-50 transition-all duration-200
            ${error ? 'border-red-500 focus-visible:ring-red-500' : ''}
            ${className}
          `}
          {...props}
        />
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

Input.displayName = 'Input';
