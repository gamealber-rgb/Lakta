import React from 'react';
import { cn } from '@/utils';

interface OtpInputGroupProps {
  value: string[];
  onChange: (index: number, value: string) => void;
  onKeyDown?: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  onPaste?: (e: React.ClipboardEvent) => void;
  inputRefs?: React.MutableRefObject<(HTMLInputElement | null)[]>;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
}

export const OtpInputGroup: React.FC<OtpInputGroupProps> = ({
  value,
  onChange,
  onKeyDown,
  onPaste,
  inputRefs,
  disabled,
  className,
  inputClassName,
}) => (
  <div
    className={cn(
      'mx-auto grid w-full max-w-[16.5rem] grid-cols-6 gap-1.5 sm:max-w-xs sm:gap-2',
      className
    )}
    dir="ltr"
    onPaste={onPaste}
  >
    {value.map((digit, index) => (
      <input
        key={index}
        ref={(el) => {
          if (inputRefs) inputRefs.current[index] = el;
        }}
        type="text"
        inputMode="numeric"
        autoComplete={index === 0 ? 'one-time-code' : 'off'}
        maxLength={1}
        value={digit}
        onChange={(e) => onChange(index, e.target.value)}
        onKeyDown={(e) => onKeyDown?.(index, e)}
        disabled={disabled}
        aria-label={`رقم ${index + 1}`}
        className={cn(
          'aspect-square w-full min-w-0 rounded-lg border-2 border-light-border bg-light-bg text-center text-base font-bold text-light-text outline-none transition-all focus:border-light-heading focus:ring-2 focus:ring-light-heading dark:border-dark-border dark:bg-dark-bg dark:text-dark-text sm:text-lg',
          inputClassName
        )}
      />
    ))}
  </div>
);
