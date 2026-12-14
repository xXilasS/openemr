import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle';
  width?: string | number;
  height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({ 
  className = '', 
  variant = 'text', 
  width, 
  height 
}) => {
  const baseStyles = 'animate-pulse bg-wolfapp-blue-100/50';
  
  const variantStyles = {
    text: 'h-4 w-full rounded-wolf-sm',
    rect: 'rounded-wolf-md',
    circle: 'rounded-full'
  };

  const style: React.CSSProperties = {
    width: width,
    height: height
  };

  return (
    <div 
      className={`${baseStyles} ${variantStyles[variant]} ${className}`} 
      style={style}
    />
  );
};
