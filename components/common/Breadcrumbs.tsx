'use client';

import React from 'react';
import Link from 'next/link';
import { BreadcrumbItem } from '@/types';
import { cn } from '@/utils/cn';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className }) => {
  return (
    <nav className={cn('flex items-center text-xs font-semibold py-2 text-text-secondary select-none', className)}>
      <ol className="flex items-center gap-1.5 list-none p-0 m-0">
        <li>
          <Link href="/" className="hover:text-primary transition-colors no-underline">
            Home
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <React.Fragment key={idx}>
              <li className="text-gray-400">/</li>
              <li>
                {item.link && !isLast ? (
                  <Link href={item.link} className="hover:text-primary transition-colors no-underline">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-text-primary font-bold">{item.label}</span>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
