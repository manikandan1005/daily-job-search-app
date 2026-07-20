'use client';

import React from 'react';
import { InboxOutlined } from '@ant-design/icons';
import { cn } from '@/utils/cn';
import { Typography } from './Typography';
import { Button } from './Button';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No Opportunities Found',
  description = 'Try updating your search query or adjusting your filters to find suitable positions.',
  icon = <InboxOutlined className="text-5xl text-text-secondary opacity-40 mb-2" />,
  actionLabel,
  onAction,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-border-theme rounded-2xl max-w-md mx-auto my-8 bg-surface/50 backdrop-blur-sm',
        className
      )}
    >
      <div className="mb-4">{icon}</div>
      <Typography variant="card-title" className="mb-2 font-extrabold text-text-primary">
        {title}
      </Typography>
      <Typography variant="body" className="text-text-secondary mb-6 max-w-sm">
        {description}
      </Typography>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
