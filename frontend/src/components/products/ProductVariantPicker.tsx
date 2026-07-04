import React from 'react';
import { cn } from '@/utils';
import type { ProductColorOption } from '@/utils/productVariants';

interface ProductVariantPickerProps {
  sizes?: string[];
  colors?: ProductColorOption[];
  material?: string;
  selectedSize?: string;
  selectedColor?: string;
  onSizeChange: (size: string) => void;
  onColorChange: (color: string) => void;
}

export const ProductVariantPicker: React.FC<ProductVariantPickerProps> = ({
  sizes = [],
  colors = [],
  material,
  selectedSize,
  selectedColor,
  onSizeChange,
  onColorChange,
}) => {
  const hasSizes = sizes.length > 0;
  const hasColors = colors.length > 0;

  if (!hasSizes && !hasColors && !material) return null;

  return (
    <div className="mb-6 space-y-4 rounded-xl border border-light-border bg-light-bg/50 p-4 dark:border-dark-border dark:bg-dark-bg/50">
      {hasSizes && (
        <div>
          <p className="mb-2 text-sm font-semibold text-light-heading dark:text-dark-heading">
            القياس <span className="text-red-500">*</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onSizeChange(size)}
                className={cn(
                  'min-w-[3rem] rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                  selectedSize === size
                    ? 'border-light-heading bg-light-heading text-white dark:border-dark-heading dark:bg-dark-heading'
                    : 'border-light-border bg-white text-light-text hover:border-light-heading dark:border-dark-border dark:bg-dark-bg dark:text-dark-text dark:hover:border-dark-heading'
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {hasColors && (
        <div>
          <p className="mb-2 text-sm font-semibold text-light-heading dark:text-dark-heading">
            اللون <span className="text-red-500">*</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <button
                key={color.name}
                type="button"
                onClick={() => onColorChange(color.name)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                  selectedColor === color.name
                    ? 'border-light-heading ring-2 ring-light-heading/30 dark:border-dark-heading dark:ring-dark-heading/30'
                    : 'border-light-border bg-white hover:border-light-heading dark:border-dark-border dark:bg-dark-bg dark:hover:border-dark-heading'
                )}
              >
                <span
                  className="h-5 w-5 rounded-full border border-light-border dark:border-dark-border"
                  style={{ backgroundColor: color.hex || '#d1d5db' }}
                />
                {color.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {material && (
        <p className="text-sm text-light-secondaryText dark:text-dark-text">
          <span className="font-medium text-light-heading dark:text-dark-heading">الخامة: </span>
          {material}
        </p>
      )}
    </div>
  );
};
