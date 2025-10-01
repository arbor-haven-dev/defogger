import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: 'production' | 'in_development' | 'planning' | 'blocked' | 'review';
  children: React.ReactNode;
}

export function Badge({ 
  status = 'planning', 
  className, 
  children, 
  ...props 
}: BadgeProps) {
  const statusClasses = {
    production: 'bg-green-100 text-green-800',
    in_development: 'bg-yellow-100 text-yellow-800',
    planning: 'bg-gray-100 text-gray-800',
    blocked: 'bg-red-100 text-red-800',
    review: 'bg-blue-100 text-blue-800'
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium',
        statusClasses[status],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
