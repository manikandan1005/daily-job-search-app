'use client';

import React from 'react';
import { typography, TypographyVariant } from '@/theme/typography';
import { cn } from '@/utils/cn';

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  component?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'label' | 'span';
  children: React.ReactNode;
}

const defaultComponentMap: Record<TypographyVariant, NonNullable<TypographyProps['component']>> = {
  'page-title': 'h1',
  'section-title': 'h2',
  'card-title': 'h3',
  subtitle: 'p',
  body: 'p',
  caption: 'span',
  small: 'span',
};

export const Typography: React.FC<TypographyProps> = ({
  variant = 'body',
  component,
  className,
  children,
  ...props
}) => {
  const Component = component ?? defaultComponentMap[variant];
  const variantClass = typography.sizes[variant] || '';

  return (
    <Component
      className={cn(
        variantClass,
        'transition-colors duration-200',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};
