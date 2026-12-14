import React from 'react';
import { Card, CardHeader, CardContent, Typography } from '../core';
import { Skeleton } from '../feedback/Skeleton';
import { WidgetErrorBoundary } from './WidgetErrorBoundary';

interface WidgetContainerProps {
  title: string;
  isLoading?: boolean;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const WidgetContainer: React.FC<WidgetContainerProps> = ({
  title,
  isLoading = false,
  children,
  actions,
  className = ''
}) => {
  return (
    <WidgetErrorBoundary title={title}>
      <Card className={`flex flex-col h-full bg-white/80 ${className}`}>
        <CardHeader className="flex items-center justify-between py-3 px-4">
          <Typography variant="h4" weight="semibold" className="text-wolfapp-blue-800">
            {title}
          </Typography>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </CardHeader>
        <CardContent className="flex-1 p-4">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton variant="text" />
              <Skeleton variant="text" width="80%" />
              <Skeleton variant="rect" height={100} />
            </div>
          ) : (
            children
          )}
        </CardContent>
      </Card>
    </WidgetErrorBoundary>
  );
};
