import { forwardRef } from 'react';

import { cn } from '@/utils/cn';



interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {

  label?: string;

  error?: string;

  options: { value: string; label: string }[];

}



export const Select = forwardRef<HTMLSelectElement, SelectProps>(

  ({ label, error, options, className, ...props }, ref) => (

    <div className="w-full">

      {label && <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>}

      <select

        ref={ref}

        className={cn(

          'w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20',

          error && 'border-red-500',

          className

        )}

        {...props}

      >

        {options.map((opt) => (

          <option key={opt.value} value={opt.value}>

            {opt.label}

          </option>

        ))}

      </select>

      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}

    </div>

  )

);

Select.displayName = 'Select';

