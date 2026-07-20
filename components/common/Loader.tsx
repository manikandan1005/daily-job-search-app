'use client';

import React from 'react';
import { cn } from '@/utils/cn';

interface LoaderProps {
  variant?: 'spinner' | 'skeleton-card' | 'skeleton-list';
  className?: string;
}

export const Loader: React.FC<LoaderProps> = ({ variant = 'spinner', className }) => {
  if (variant === 'spinner') {
    return (
      <div className={cn('flex items-center justify-center py-10 w-full', className)}>
        <svg
          className="animate-spin h-8 w-8 text-primary"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'skeleton-card') {
    return (
      <div className={cn('bg-surface border border-border-theme rounded-xl p-5 w-full flex flex-col gap-3 animate-pulse', className)}>
        <div className="h-4 bg-hover-theme rounded w-1/3" />
        <div className="h-6 bg-hover-theme rounded w-3/4" />
        <div className="flex gap-2 mt-2">
          <div className="h-5 bg-hover-theme rounded-full w-16" />
          <div className="h-5 bg-hover-theme rounded-full w-20" />
        </div>
        <div className="h-4 bg-hover-theme rounded w-1/2 mt-2" />
      </div>
    );
  }

  if (variant === 'skeleton-list') {
    return (
      <div className={cn('flex flex-col gap-4 w-full', className)}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <Loader key={idx} variant="skeleton-card" />
        ))}
      </div>
    );
  }

  return null;
};
