'use client';

import React from 'react';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { cn } from '@/utils/cn';
import { Button } from './Button';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className,
}) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }).map((_, idx) => idx + 1);

  return (
    <div className={cn('flex items-center justify-center gap-1.5 py-4 w-full select-none', className)}>
      <Button
        variant="outline"
        size="sm"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="px-2 py-2"
        leftIcon={<LeftOutlined />}
      />

      {pages.map((p) => {
        const isActive = p === currentPage;
        return (
          <Button
            key={p}
            variant={isActive ? 'primary' : 'outline'}
            size="sm"
            onClick={() => onPageChange(p)}
            className={cn('w-9 h-9 p-0 font-bold', isActive ? '' : 'text-text-secondary')}
          >
            {p}
          </Button>
        );
      })}

      <Button
        variant="outline"
        size="sm"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="px-2 py-2"
        leftIcon={<RightOutlined />}
      />
    </div>
  );
};
