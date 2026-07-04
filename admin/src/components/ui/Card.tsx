import React from 'react';
import { cn } from '@/utils/cn';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  description?: string;
}

export const Card: React.FC<CardProps> = ({ children, className, title, description }) => (
  <div className={cn('rounded-xl border border-slate-200/80 bg-white p-6 shadow-card', className)}>
    {(title || description) && (
      <div className="mb-4 border-b border-slate-100 pb-4">
        {title && <h3 className="text-lg font-semibold text-slate-900">{title}</h3>}
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
    )}
    {children}
  </div>
);
