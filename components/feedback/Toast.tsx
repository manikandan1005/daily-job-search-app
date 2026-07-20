'use client';

import React, { useEffect } from 'react';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import { cn } from '@/utils/cn';
import { ToastType } from '@/types';

interface ToastProps extends ToastType {
  onClose: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({
  id,
  message,
  type = 'info',
  duration = 3000,
  onClose,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const icons = {
    success: <CheckCircleOutlined className="text-success text-lg" />,
    info: <InfoCircleOutlined className="text-blue-500 text-lg" />,
    warning: <ExclamationCircleOutlined className="text-warning text-lg" />,
    error: <CloseCircleOutlined className="text-error text-lg" />,
  };

  const borderColors = {
    success: 'border-l-4 border-l-success',
    info: 'border-l-4 border-l-blue-500',
    warning: 'border-l-4 border-l-warning',
    error: 'border-l-4 border-l-error',
  };

  return (
    <div
      className={cn(
        'flex items-center gap-3 p-4 bg-surface text-text-primary rounded-lg border border-border-theme shadow-theme-lg min-w-[280px] max-w-sm animate-in slide-in-from-right-5 duration-300',
        borderColors[type]
      )}
    >
      <div className="flex-shrink-0">{icons[type]}</div>
      <div className="flex-1 text-sm font-semibold text-text-primary leading-snug">{message}</div>
      <button
        onClick={() => onClose(id)}
        className="flex-shrink-0 text-text-secondary hover:text-text-primary p-0.5 rounded transition-colors border-0 bg-transparent cursor-pointer"
      >
        <CloseOutlined className="text-xs" />
      </button>
    </div>
  );
};
