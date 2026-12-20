'use client';

import React, { useEffect } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import { cn } from '@/utils/cn';
import { Button } from './Button';
import { Typography } from './Typography';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
}) => {
  // Prevent scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[var(--concrete)]/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Container */}
      <div className="bg-surface text-text-primary rounded-xl border border-border-theme shadow-theme-lg w-full max-w-lg overflow-hidden relative z-10 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-theme">
          {title ? (
            <Typography variant="card-title" className="m-0 font-bold">
              {title}
            </Typography>
          ) : (
            <div />
          )}
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary hover:bg-hover-theme p-1.5 rounded-lg transition-colors border-0 bg-transparent cursor-pointer"
          >
            <CloseOutlined className="text-base" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 max-h-[70vh] overflow-y-auto">
          {children}
        </div>

        {/* Footer */}
        {footer !== undefined && (
          <div className="flex justify-end gap-3 px-6 py-4 border-t border-border-theme bg-hover-theme/30">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
