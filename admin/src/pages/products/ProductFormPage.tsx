import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { useCategories } from '@/hooks/useCategories';
import { adminProductsService } from '@/services/adminProductsService';
import { adminStoresService } from '@/services/adminStoresService';
import type { Store } from '@/types/store';
import { Button, Input, Card, Select, Textarea, Checkbox } from '@/components/ui';
import { ImageUpload } from '@/components/shared/ImageUpload';
import { PageHeader } from '@/components/shared/PageHeader';
import { useToast } from '@/components/ui/Toast';
import { CURRENCY_SYMBOL } from '@/utils/currency';
import { ProductVariantsEditor } from '@/components/products/ProductVariantsEditor';
import { supportsVariants, type ProductColorOption } from '@/utils/productVariants';

const schema = z
  .object({
    name: z.string().min(1, 'الاسم مطلوب'),
    original_price: z.coerce.number().positive('السعر قبل العرض يجب أن يكون موجباً').optional().or(z.literal('')),
    price: z.coerce.number().positive('سعر العرض يجب أن يكون موجباً'),
    has_warranty: z.boolean(),
    warranty_period: z.coerce.number().positive('أدخل مدة الضمان').optional().or(z.literal('')),
    warranty_unit: z.enum(['months', 'years']).optional(),
    image: z.string().min(1, 'الصورة مطلوبة'),
    category: z.string().min(1, 'اختر تصنيفاً'),
    description: z.string().optional(),
    store_id: z.string().optional(),
    in_stock: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.original_price && data.original_price <= data.price) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'السعر قبل العرض يجب أن يكون أعلى من سعر العرض',
        path: ['original_price'],
      });
    }
    if (data.has_warranty) {
      if (!data.warranty_period) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'أدخل مدة الضمان',
          path: ['warranty_period'],
        });
      }
      if (!data.warranty_unit) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'اختر وحدة الضمان',
          path: ['warranty_unit'],
        });
      }
    }
  });

type FormData = z.infer<typeof schema>;

export const ProductFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { formOptions: categoryOptions } = useCategories();
  const [stores, setStores] = useState<Store[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState<ProductColorOption[]>([]);
  const [material, setMaterial] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      has_warranty: false,
      warranty_unit: 'years',
      in_stock: true,
    },
  });

  const image = watch('image');
  const hasWarranty = watch('has_warranty');
  const category = watch('category');
  const showVariants = supportsVariants(category);

  useEffect(() => {
    if (!showVariants) {
      setSizes([]);
      setColors([]);
      setMaterial('');
    }
  }, [showVariants]);

  useEffect(() => {
    adminStoresService.list(0, 200).then(setStores);
    if (id) {
      adminProductsService.getById(Number(id)).then((p) => {
        reset({
          name: p.name,
          price: p.price,
          original_price: p.original_price ?? '',
          has_warranty: p.has_warranty ?? false,
          warranty_period: p.warranty_period ?? '',
          warranty_unit: p.warranty_unit ?? 'years',
          image: p.image,
          category: p.category,
          description: p.description || '',
          store_id: p.store_id ? String(p.store_id) : '',
          in_stock: p.in_stock ?? true,
        });
        setSizes(p.available_sizes ?? []);
        setColors(p.available_colors ?? []);
        setMaterial(p.material ?? '');
      });
    }
  }, [id, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      const payload = {
        name: data.name,
        price: data.price,
        image: data.image,
        category: data.category,
        description: data.description || undefined,
        original_price: data.original_price ? Number(data.original_price) : undefined,
        has_warranty: data.has_warranty,
        warranty_period: data.has_warranty && data.warranty_period ? Number(data.warranty_period) : undefined,
        warranty_unit: data.has_warranty ? data.warranty_unit : undefined,
        available_sizes: showVariants && sizes.length > 0 ? sizes : undefined,
        available_colors: showVariants && colors.length > 0 ? colors : undefined,
        material: showVariants && material.trim() ? material.trim() : undefined,
        in_stock: data.in_stock,
        store_id: data.store_id ? Number(data.store_id) : undefined,
      };
      if (isEdit && id) {
        await adminProductsService.update(Number(id), payload);
        toast.success('تم تحديث المنتج');
      } else {
        await adminProductsService.create(payload);
        toast.success('تم إضافة المنتج');
      }
      navigate('/products');
    } catch {
      toast.error('فشل حفظ المنتج');
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={isEdit ? 'تعديل منتج' : 'منتج جديد'} />
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="اسم المنتج *" error={errors.name?.message} {...register('name')} />

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
            <Checkbox label="متوفر في المتجر" {...register('in_stock')} />
            <p className="text-xs text-slate-500 -mt-1">
              إذا ألغيت التحديد، سيظهر للمستخدم «نفذت الكمية» ولن يتمكن من إضافة المنتج للسلة.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">التسعير</h3>
              <p className="mt-1 text-xs text-slate-500">
                السعر قبل العرض يظهر للمستخدم مشطوباً، وسعر العرض هو السعر النهائي البارز.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={`السعر قبل العرض (${CURRENCY_SYMBOL})`}
                type="number"
                step="0.01"
                placeholder="اختياري — قبل الخصم"
                error={errors.original_price?.message}
                {...register('original_price')}
              />
              <Input
                label={`سعر العرض (${CURRENCY_SYMBOL}) *`}
                type="number"
                step="0.01"
                placeholder="السعر بعد الخصم"
                error={errors.price?.message}
                {...register('price')}
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4 space-y-4">
            <Checkbox
              label="المنتج يتضمن ضماناً"
              description="فعّل هذا الخيار إذا كان للمنتج ضمان من المتجر"
              {...register('has_warranty')}
            />
            {hasWarranty && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="مدة الضمان *"
                  type="number"
                  min={1}
                  step="1"
                  error={errors.warranty_period?.message}
                  {...register('warranty_period')}
                />
                <Select
                  label="وحدة المدة *"
                  options={[
                    { value: 'years', label: 'سنوات' },
                    { value: 'months', label: 'أشهر' },
                  ]}
                  error={errors.warranty_unit?.message}
                  {...register('warranty_unit')}
                />
              </div>
            )}
          </div>

          <Select
            label="التصنيف *"
            options={[{ value: '', label: 'اختر تصنيفاً' }, ...categoryOptions]}
            {...register('category')}
          />

          {showVariants && (
            <ProductVariantsEditor
              sizes={sizes}
              colors={colors}
              material={material}
              onSizesChange={setSizes}
              onColorsChange={setColors}
              onMaterialChange={setMaterial}
            />
          )}

          <ImageUpload
            label="صورة المنتج *"
            value={image}
            onChange={(url) => setValue('image', url, { shouldValidate: true })}
            error={errors.image?.message}
          />
          <Textarea label="الوصف" {...register('description')} />
          <Select
            label="المتجر"
            options={[
              { value: '', label: '— بدون متجر —' },
              ...stores.map((s) => ({ value: String(s.id), label: s.name })),
            ]}
            {...register('store_id')}
          />
          <div className="flex gap-2 border-t border-slate-100 pt-4">
            <Button type="submit" isLoading={isSubmitting}>
              حفظ
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/products')}>
              إلغاء
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
