import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Button, Input, Card } from '@/components/ui';
import { APP_NAME } from '@/constants/auth';
import { AdminAccessDeniedError } from '@/services/authService';
import { LayoutDashboard } from 'lucide-react';

const schema = z.object({
  email: z.string().email('بريد إلكتروني غير صالح'),
  password: z.string().min(8, 'كلمة المرور 8 أحرف على الأقل'),
});

type FormData = z.infer<typeof schema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, error, clearError, isLoading } = useAuthStore();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    clearError();
    try {
      await login(data.email, data.password);
      navigate('/dashboard');
    } catch (e) {
      if (e instanceof AdminAccessDeniedError) {
        setError('root', { message: e.message });
      }
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden flex-1 flex-col justify-between bg-sidebar p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-xl font-bold">ل</div>
          <span className="text-xl font-bold">{APP_NAME}</span>
        </div>
        <div>
          <h2 className="text-3xl font-bold leading-snug">إدارة متجرك من مكان واحد</h2>
          <p className="mt-4 max-w-md text-sidebar-text">
            تتبع المبيعات، المنتجات، المتاجر والطلبات — لوحة تحكم مخصّصة لفريق لقطة.
          </p>
        </div>
        <p className="text-xs text-sidebar-text">© لقطة — لوحة التحكم</p>
      </div>
      <div className="flex flex-1 items-center justify-center bg-content-bg p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <LayoutDashboard className="h-8 w-8 text-brand" />
            <span className="text-xl font-bold text-slate-900">{APP_NAME}</span>
          </div>
          <Card>
            <h1 className="mb-1 text-xl font-bold text-slate-900">تسجيل الدخول</h1>
            <p className="mb-6 text-sm text-slate-500">للمديرين وأصحاب المتاجر فقط</p>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input label="البريد الإلكتروني" type="email" error={errors.email?.message} {...register('email')} />
              <Input label="كلمة المرور" type="password" error={errors.password?.message} {...register('password')} />
              {(errors.root?.message || error) && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {errors.root?.message || error}
                </p>
              )}
              <Button type="submit" className="w-full" isLoading={isLoading}>
                دخول
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};
