import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { adminUsersService } from '@/services/adminUsersService';
import type { User, UserRole } from '@/types/auth';
import { Card, Button, Select, Input, Checkbox } from '@/components/ui';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { useToast } from '@/components/ui/Toast';

const roleOptions = [
  { value: 'customer', label: 'عميل' },
  { value: 'store_owner', label: 'صاحب متجر' },
  { value: 'mall_owner', label: 'مالك مول' },
  { value: 'admin', label: 'مدير' },
];

const schema = z.object({
  role: z.enum(['customer', 'store_owner', 'mall_owner', 'admin']),
  is_active: z.boolean(),
});

type FormData = z.infer<typeof schema>;

export const UserDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { control, handleSubmit, reset, formState: { isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (id) {
      adminUsersService.getById(Number(id)).then((u) => {
        setUser(u);
        reset({ role: u.role, is_active: u.is_active });
      });
    }
  }, [id, reset]);

  if (!user) return <p className="text-slate-500">جاري التحميل...</p>;

  const onSubmit = async (data: FormData) => {
    try {
      const updated = await adminUsersService.update(user.id, data);
      setUser(updated);
      toast.success('تم تحديث المستخدم');
    } catch {
      toast.error('فشل التحديث');
    }
  };

  const handleDeactivate = async () => {
    try {
      await adminUsersService.deactivate(user.id);
      toast.success('تم تعطيل الحساب');
      navigate('/users');
    } catch {
      toast.error('فشل تعطيل الحساب');
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader title="تفاصيل المستخدم" />
      <Button variant="ghost" onClick={() => navigate('/users')}>
        ← رجوع للقائمة
      </Button>
      <Card title={user.name}>
        <div className="space-y-4">
          <Input label="الاسم" value={user.name} readOnly disabled />
          <Input label="البريد الإلكتروني" value={user.email} readOnly disabled />
          <Checkbox label="البريد موثّق" checked={user.is_verified} disabled description="للعرض فقط — التعديل من API لاحقاً" />
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 border-t border-slate-100 pt-4">
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <Select
                  label="الدور"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value as UserRole)}
                  options={roleOptions}
                />
              )}
            />
            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <Checkbox
                  label="حساب نشط"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              )}
            />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" isLoading={isSubmitting}>حفظ التغييرات</Button>
              <Button type="button" variant="danger" onClick={() => setConfirmOpen(true)}>
                تعطيل الحساب
              </Button>
            </div>
          </form>
        </div>
      </Card>
      <ConfirmDialog
        open={confirmOpen}
        title="تعطيل المستخدم"
        message={`هل أنت متأكد من تعطيل حساب ${user.name}؟`}
        onConfirm={handleDeactivate}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
