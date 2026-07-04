import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import {
  PRESET_SIZES,
  colorNameToHex,
  hexToColorName,
  type ProductColorOption,
} from '@/utils/productVariants';

interface ProductVariantsEditorProps {
  sizes: string[];
  colors: ProductColorOption[];
  material: string;
  onSizesChange: (sizes: string[]) => void;
  onColorsChange: (colors: ProductColorOption[]) => void;
  onMaterialChange: (material: string) => void;
}

export const ProductVariantsEditor: React.FC<ProductVariantsEditorProps> = ({
  sizes,
  colors,
  material,
  onSizesChange,
  onColorsChange,
  onMaterialChange,
}) => {
  const [sizeInput, setSizeInput] = useState('');
  const [colorName, setColorName] = useState('');
  const [colorHex, setColorHex] = useState('#000000');

  const addSize = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || sizes.includes(trimmed)) return;
    onSizesChange([...sizes, trimmed]);
    setSizeInput('');
  };

  const handleColorHexChange = (hex: string) => {
    setColorHex(hex);
    setColorName(hexToColorName(hex));
  };

  const handleColorNameChange = (name: string) => {
    setColorName(name);
    const hex = colorNameToHex(name);
    if (hex) setColorHex(hex);
  };

  const addColor = () => {
    const name = colorName.trim();
    if (!name || colors.some((c) => c.name === name)) return;
    onColorsChange([...colors, { name, hex: colorHex }]);
    setColorName('');
    setColorHex('#000000');
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">خيارات الملابس (قياس / لون)</h3>
        <p className="mt-1 text-xs text-slate-500">
          أضف القياسات والألوان المتوفرة — اسم اللون يُعبّأ تلقائياً عند اختيار اللون من المنتقي والعكس.
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">القياسات المتوفرة</label>
        <div className="mb-2 flex flex-wrap gap-2">
          {PRESET_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => addSize(size)}
              disabled={sizes.includes(size)}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-brand hover:text-brand disabled:opacity-40"
            >
              {size}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="قياس مخصص (مثال: 42)"
            value={sizeInput}
            onChange={(e) => setSizeInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSize(sizeInput);
              }
            }}
          />
          <Button type="button" variant="ghost" onClick={() => addSize(sizeInput)}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {sizes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((size) => (
              <span
                key={size}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm border border-slate-200"
              >
                {size}
                <button
                  type="button"
                  onClick={() => onSizesChange(sizes.filter((s) => s !== size))}
                  className="text-slate-400 hover:text-red-500"
                  aria-label={`حذف ${size}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">الألوان المتوفرة</label>
        <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
          <Input
            placeholder="اسم اللون (مثال: أسود)"
            value={colorName}
            onChange={(e) => handleColorNameChange(e.target.value)}
          />
          <input
            type="color"
            value={colorHex}
            onChange={(e) => handleColorHexChange(e.target.value)}
            className="h-10 w-full cursor-pointer rounded-lg border border-slate-200 sm:w-14"
            title="لون العرض"
          />
          <Button type="button" variant="ghost" onClick={addColor}>
            إضافة لون
          </Button>
        </div>
        {colors.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {colors.map((color) => (
              <span
                key={color.name}
                className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm border border-slate-200"
              >
                <span
                  className="h-4 w-4 rounded-full border border-slate-200"
                  style={{ backgroundColor: color.hex || '#ccc' }}
                />
                {color.name}
                <button
                  type="button"
                  onClick={() => onColorsChange(colors.filter((c) => c.name !== color.name))}
                  className="text-slate-400 hover:text-red-500"
                  aria-label={`حذف ${color.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <Input
        label="الخامة / تفاصيل إضافية (اختياري)"
        placeholder="مثال: قطن 100%..."
        value={material}
        onChange={(e) => onMaterialChange(e.target.value)}
      />
    </div>
  );
};
