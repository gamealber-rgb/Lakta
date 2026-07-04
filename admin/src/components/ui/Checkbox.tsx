import { forwardRef } from 'react';
import { cn } from '@/utils/cn';

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, className, ...props }, ref) => (
    <label className={cn('flex cursor-pointer items-start gap-3', className)}>
      <input
        ref={ref}
        type="checkbox"
        className="mt-1 h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
        {...props}
      />
      <span>
        <span className="block text-sm font-medium text-slate-700">{label}</span>
        {description && <span className="block text-xs text-slate-500">{description}</span>}
      </span>
    </label>
  )
);

Checkbox.displayName = 'Checkbox';
