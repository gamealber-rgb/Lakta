export const VARIANT_CATEGORIES = ['ملابس'] as const;

export function supportsVariants(category: string): boolean {
  return category === 'ملابس';
}

export const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export interface ProductColorOption {
  name: string;
  hex?: string;
}

/** Common Arabic color names mapped to hex values */
export const NAMED_COLORS: Record<string, string> = {
  أسود: '#000000',
  أبيض: '#FFFFFF',
  أحمر: '#DC2626',
  أزرق: '#2563EB',
  'أزرق فاتح': '#60A5FA',
  'أزرق داكن': '#1E3A8A',
  أخضر: '#16A34A',
  'أخضر زيتي': '#4D7C0F',
  رمادي: '#6B7280',
  'رمادي فاتح': '#D1D5DB',
  بيج: '#D4A574',
  كحلي: '#1E3A5F',
  وردي: '#EC4899',
  'وردي فاتح': '#F9A8D4',
  بني: '#92400E',
  'بني فاتح': '#B45309',
  أصفر: '#EAB308',
  برتقالي: '#EA580C',
  بنفسجي: '#9333EA',
  ذهبي: '#CA8A04',
  فضي: '#9CA3AF',
  كريمي: '#FFFDD0',
  عنابي: '#800020',
  navy: '#000080',
};

export function normalizeHex(hex: string): string {
  const value = hex.trim().toUpperCase();
  return value.startsWith('#') ? value : `#${value}`;
}

export function colorNameToHex(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  if (NAMED_COLORS[trimmed]) return NAMED_COLORS[trimmed];
  const lower = trimmed.toLowerCase();
  const match = Object.entries(NAMED_COLORS).find(
    ([colorName]) => colorName.toLowerCase() === lower
  );
  return match ? match[1] : null;
}

export function hexToColorName(hex: string): string {
  const normalized = normalizeHex(hex);
  for (const [name, value] of Object.entries(NAMED_COLORS)) {
    if (normalizeHex(value) === normalized) return name;
  }
  return normalized;
}
