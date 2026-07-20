'use client';

import React from 'react';
import { cn } from '@/utils/cn';

export interface TabItem {
  key: string;
  label: React.ReactNode;
  content?: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  activeKey,
  onChange,
  className,
}) => {
  return (
    <div className={cn('w-full flex flex-col gap-4', className)}>
      <div className="flex border-b border-border-theme overflow-x-auto scrollbar-none">
        {items.map((item) => {
          const isActive = item.key === activeKey;
          return (
            <button
              key={item.key}
              onClick={() => onChange(item.key)}
              className={cn(
                'px-4 py-2.5 text-sm font-semibold border-b-2 transition-all duration-200 whitespace-nowrap cursor-pointer -mb-[2px] bg-transparent border-transparent',
                isActive
                  ? 'border-primary text-primary font-bold'
                  : 'text-text-secondary hover:text-text-primary hover:border-border-theme'
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div className="w-full">
        {items.find((item) => item.key === activeKey)?.content}
      </div>
    </div>
  );
};
