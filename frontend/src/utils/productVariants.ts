/** Categories that support size/color/material variants (clothing only) */
export const VARIANT_CATEGORIES = ['ملابس'] as const;

export function supportsVariants(category: string): boolean {
  return category === 'ملابس';
}

export const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export interface ProductColorOption {
  name: string;
  hex?: string;
}

export function buildCartKey(productId: number, size?: string, color?: string): string {
  return `${productId}:${size ?? ''}:${color ?? ''}`;
}

export function productHasVariants(product: {
  availableSizes?: string[];
  availableColors?: ProductColorOption[];
}): boolean {
  return (
    (product.availableSizes?.length ?? 0) > 0 || (product.availableColors?.length ?? 0) > 0
  );
}
