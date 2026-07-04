import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { adminStoresService } from '@/services/adminStoresService';
import { adminUsersService } from '@/services/adminUsersService';
import type { User } from '@/types/auth';
import { Button, Input, Card, Textarea, Checkbox, Select } from '@/components/ui';
import { ImageUpload } from '@/components/shared/ImageUpload';
import { PageHeader } from '@/components/shared/PageHeader';
import { useToast } from '@/components/ui/Toast';
import { useAuthStore } from '@/stores/authStore';

const schema = z.object({
  name: z.string().min(1, 'الاسم مطلوب'),
  slug: z.string().optional(),
  description: z.string().optional(),
  logo: z.string().optional(),
  banner: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('بريد غير صالح').optional().or(z.literal('')),
  address: z.string().optional(),
  owner_id: z.string().optional(),
  is_active: z.boolean(),
});

type FormData = z.infer<typeof schema>;

export const StoreFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const isAdmin = useAuthStore((s) => s.user?.role === 'admin');
  const [owners, setOwners] = useState<User[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { is_active: true },
  });

  const logo = watch('logo');
  const banner = watch('banner');

  useEffect(() => {
    if (isAdmin) {
      adminUsersService.list({ limit: 200 }).then((users) =>
        setOwners(users.filter((u) => u.role === 'store_owner' || u.role === 'admin'))
      );
    }
  }, [isAdmin]);

  useEffect(() => {
    if (id) {
      adminStoresService.getById(Number(id)).then((s) =>
        reset({
          name: s.name,
          slug: s.slug,
          description: s.description || '',
          logo: s.logo || '',
          banner: s.banner || '',
          phone: s.phone || '',
          email: s.email || '',
          address: s.address || '',
          owner_id: s.owner_id ? String(s.owner_id) : '',
          is_active: s.is_active,
        })
      );
    }
  }, [id, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      const payload = {
        name: data.name,
        slug: data.slug || undefined,
        description: data.description || undefined,
        logo: data.logo || undefined,
        banner: data.banner || undefined,
        phone: data.phone || undefined,
        email: data.email || undefined,
        address: data.address || undefined,
        is_active: data.is_active,
        owner_id: data.owner_id ? Number(data.owner_id) : undefined,
      };
      if (isEdit && id) {
        await adminStoresService.update(Number(id), payload);
        toast.success('تم تحديث المتجر');
      } else {
        await adminStoresService.create(payload);
        toast.success('تم إنشاء المتجر');
      }
      navigate('/stores');
    } catch {
      toast.error('فشل حفظ المتجر');
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={isEdit ? 'تعديل متجر' : 'متجر جديد'} />
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="اسم المتجر *" error={errors.name?.message} {...register('name')} />
          <Input label="الرابط (slug)" hint="يُولَّد تلقائياً إن تُرك فارغاً" {...register('slug')} />
          <Textarea label="الوصف" {...register('description')} />
          {isAdmin && (
            <Select
              label="مالك المتجر"
              options={[
                { value: '', label: '— بدون مالك —' },
                ...owners.map((u) => ({ value: String(u.id), label: `${u.name} (${u.email})` })),
              ]}
              {...register('owner_id')}
            />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="الهاتف" {...register('phone')} />
            <Input label="البريد" type="email" error={errors.email?.message} {...register('email')} />
          </div>
          <Input label="العنوان" {...register('address')} />
          <ImageUpload label="الشعار" value={logo} onChange={(url) => setValue('logo', url)} />
          <ImageUpload label="البانر" value={banner} onChange={(url) => setValue('banner', url)} />
          <Controller
            name="is_active"
            control={control}
            render={({ field }) => (
              <Checkbox
                label="متجر نشط"
                checked={field.value}
                onChange={(e) => field.onChange(e.target.checked)}
              />
            )}
          />
          <div className="flex gap-2 border-t border-slate-100 pt-4">
            <Button type="submit" isLoading={isSubmitting}>حفظ</Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/stores')}>إلغاء</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
