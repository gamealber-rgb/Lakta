import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '@/stores/authStore';
import { authService } from '@/services/authService';
import { Card, Input, Button } from '@/components/ui';
import { PageHeader } from '@/components/shared/PageHeader';
import { useToast } from '@/components/ui/Toast';
import { changePasswordSchema } from '@/utils/validations';
import { z } from 'zod';

const roleLabels = {
  admin: 'مدير النظام',
  mall_owner: 'مالك مول',
  store_owner: 'صاحب متجر',
  customer: 'عميل',
};

type PasswordForm = z.infer<typeof changePasswordSchema>;

export const ProfilePage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const toast = useToast();
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordForm>({ resolver: zodResolver(changePasswordSchema) });

  if (!user) return null;

  const onPasswordSubmit = async (data: PasswordForm) => {
    try {
      await authService.changePassword({
        current_password: data.current_password,
        new_password: data.new_password,
      });
      toast.success('تم تغيير كلمة المرور بنجاح');
      reset();
      setShowPasswordForm(false);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'فشل تغيير كلمة المرور';
      toast.error(msg);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <PageHeader title="الملف الشخصي" />

      <Card title="معلومات الحساب">
        <dl className="divide-y divide-slate-100">
          {[
            ['الاسم', user.name],
            ['البريد', user.email],
            ['الدور', roleLabels[user.role]],
            ['الحالة', user.is_active ? 'نشط' : 'معطّل'],
            ['التحقق', user.is_verified ? 'موثّق' : 'غير موثّق'],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between py-3 text-sm">
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-medium text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title="كلمة المرور والأمان">
        {!showPasswordForm ? (
          <Button onClick={() => setShowPasswordForm(true)}>تغيير كلمة المرور</Button>
        ) : (
          <form onSubmit={handleSubmit(onPasswordSubmit)} className="space-y-4">
            <Input
              label="كلمة المرور الحالية"
              type="password"
              error={errors.current_password?.message}
              {...register('current_password')}
            />
            <Input
              label="كلمة المرور الجديدة"
              type="password"
              error={errors.new_password?.message}
              {...register('new_password')}
            />
            <Input
              label="تأكيد كلمة المرور"
              type="password"
              error={errors.confirm_password?.message}
              {...register('confirm_password')}
            />
            <div className="flex gap-2">
              <Button type="submit" isLoading={isSubmitting}>
                حفظ
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setShowPasswordForm(false);
                  reset();
                }}
              >
                إلغاء
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
};
