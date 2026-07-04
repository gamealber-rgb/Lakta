import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Phone, ShieldCheck } from 'lucide-react';
import { authService } from '@/services/authService';
import { changePasswordWithOtpSchema } from '@/utils/validations';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Input, Button, Card, PasswordStrength, Spinner, OtpInputGroup } from '@/components/ui';
import { useToast } from '@/components/ui';
import { getAuthErrorMessage } from '@/utils/authErrors';
import { useAuthStore } from '@/stores/authStore';
import { z } from 'zod';

type ChangePasswordOtpFormData = z.infer<typeof changePasswordWithOtpSchema>;

type Step = 'idle' | 'otp' | 'password';

export const SecurityPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);

  const [step, setStep] = useState<Step>('idle');
  const [isRequestingOtp, setIsRequestingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [passwordValue, setPasswordValue] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const contactLabel = user?.phone ? 'رقم الهاتف' : 'البريد الإلكتروني';
  const contactValue = user?.phone || user?.email || '';

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<ChangePasswordOtpFormData>({
    resolver: zodResolver(changePasswordWithOtpSchema),
  });

  useMemo(() => {
    const subscription = watch((value) => {
      if (value.new_password) {
        setPasswordValue(value.new_password);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  useEffect(() => {
    if (otpCountdown <= 0) return;
    const timer = setTimeout(() => setOtpCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [otpCountdown]);

  useEffect(() => {
    if (step === 'otp') {
      inputRefs.current[0]?.focus();
    }
  }, [step]);

  const resetFlow = () => {
    setStep('idle');
    setVerificationToken(null);
    setOtp(['', '', '', '', '', '']);
    setPasswordValue('');
    setOtpCountdown(0);
    reset();
  };

  const handleRequestOtp = async () => {
    setIsRequestingOtp(true);
    try {
      const response = await authService.requestPasswordChangeOTP();
      toast.success(response.message || 'تم إرسال رمز التحقق');
      setStep('otp');
      setOtpCountdown(response.expires_in_seconds ?? 300);
      setOtp(['', '', '', '', '', '']);
    } catch (error: unknown) {
      toast.error(getAuthErrorMessage(error), 'فشل إرسال الرمز');
    } finally {
      setIsRequestingOtp(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').slice(0, 6);
    if (!/^\d+$/.test(pasted)) return;
    const next = [...otp];
    for (let i = 0; i < pasted.length && i < 6; i += 1) {
      next[i] = pasted[i];
    }
    setOtp(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerifyOtp = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      toast.error('يرجى إدخال الرمز الكامل المكون من ٦ أرقام');
      return;
    }

    setIsVerifyingOtp(true);
    try {
      const response = await authService.verifyPasswordChangeOTP({ otp_code: otpCode });
      setVerificationToken(response.verification_token);
      setStep('password');
      toast.success('تم التحقق بنجاح', 'يمكنك الآن تعيين كلمة مرور جديدة');
    } catch (error: unknown) {
      toast.error(getAuthErrorMessage(error), 'رمز غير صحيح');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const onSubmit = async (data: ChangePasswordOtpFormData) => {
    if (!verificationToken) {
      toast.error('يرجى إكمال التحقق أولاً');
      return;
    }

    setIsSavingPassword(true);
    try {
      await authService.changePassword({
        verification_token: verificationToken,
        new_password: data.new_password,
      });
      toast.success('تم تغيير كلمة المرور بنجاح');
      resetFlow();
    } catch (error: unknown) {
      toast.error(getAuthErrorMessage(error), 'فشل تغيير كلمة المرور');
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <AuthLayout
      title="كلمة المرور والأمان"
      subtitle=""
      onBack={() => navigate('/settings')}
    >
      <div className="space-y-3">
        <Card>
          {step === 'idle' && (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 dark:bg-green-900/20">
                <ShieldCheck className="h-7 w-7 text-green-600" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-light-heading dark:text-dark-heading">
                  تغيير كلمة المرور
                </h3>
                <p className="mt-2 text-sm text-light-secondaryText dark:text-dark-text">
                  لحماية حسابك، سنرسل رمز تحقق مكوناً من ٦ أرقام إلى{' '}
                  {contactLabel} المسجّل لدينا.
                </p>
              </div>
              {contactValue && (
                <div className="flex items-center justify-center gap-2 rounded-lg border border-light-border bg-light-bg px-4 py-3 text-sm dark:border-dark-border dark:bg-dark-bg">
                  {user?.phone ? (
                    <Phone className="h-4 w-4 text-light-icon dark:text-dark-heading" />
                  ) : (
                    <Mail className="h-4 w-4 text-light-icon dark:text-dark-heading" />
                  )}
                  <span className="font-medium text-light-heading dark:text-dark-heading" dir="ltr">
                    {contactValue}
                  </span>
                </div>
              )}
              <Button
                onClick={() => void handleRequestOtp()}
                className="w-full"
                isLoading={isRequestingOtp}
              >
                إرسال رمز التحقق
              </Button>
            </div>
          )}

          {step === 'otp' && (
            <div className="space-y-5">
              <div className="text-center">
                <h3 className="text-base font-semibold text-light-heading dark:text-dark-heading">
                  أدخل رمز التحقق
                </h3>
                <p className="mt-2 text-sm text-light-secondaryText dark:text-dark-text">
                  تم إرسال رمز مكون من ٦ أرقام إلى {contactLabel} المسجّل.
                </p>
              </div>

              <OtpInputGroup
                value={otp}
                onChange={handleOtpChange}
                onKeyDown={handleOtpKeyDown}
                onPaste={handleOtpPaste}
                inputRefs={inputRefs}
                inputClassName="border focus:border-green-500 focus:ring-green-500/30 font-semibold text-light-heading dark:text-dark-heading"
              />

              {otpCountdown > 0 && (
                <p className="text-center text-xs text-light-secondaryText dark:text-dark-text">
                  صلاحية الرمز: {Math.floor(otpCountdown / 60)}:
                  {String(otpCountdown % 60).padStart(2, '0')}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  type="button"
                  onClick={() => void handleVerifyOtp()}
                  className="flex-1"
                  isLoading={isVerifyingOtp}
                >
                  {isVerifyingOtp ? (
                    <span className="flex items-center justify-center gap-2">
                      <Spinner size="sm" className="text-white" />
                      جاري التحقق...
                    </span>
                  ) : (
                    'تحقق من الرمز'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handleRequestOtp()}
                  isLoading={isRequestingOtp}
                >
                  إعادة الإرسال
                </Button>
              </div>

              <Button type="button" variant="ghost" onClick={resetFlow} className="w-full">
                إلغاء
              </Button>
            </div>
          )}

          {step === 'password' && (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300">
                تم التحقق بنجاح. يمكنك الآن تعيين كلمة مرور جديدة.
              </div>

              <div>
                <Input
                  label="كلمة المرور الجديدة"
                  type="password"
                  placeholder="أدخل كلمة المرور الجديدة"
                  showPasswordToggle
                  error={errors.new_password}
                  {...register('new_password')}
                />
                {passwordValue && (
                  <div className="mt-2">
                    <PasswordStrength password={passwordValue} />
                  </div>
                )}
              </div>

              <Input
                label="تأكيد كلمة المرور الجديدة"
                type="password"
                placeholder="أعد إدخال كلمة المرور الجديدة"
                showPasswordToggle
                error={errors.confirm_password}
                {...register('confirm_password')}
              />

              <div className="flex gap-3 pt-2">
                <Button type="submit" className="flex-1" isLoading={isSavingPassword}>
                  حفظ كلمة المرور
                </Button>
                <Button type="button" variant="outline" onClick={resetFlow}>
                  إلغاء
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </AuthLayout>
  );
};
