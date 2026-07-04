import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { paymentService } from '@/services/paymentService';
import { useCartStore } from '@/stores/cartStore';
import { useToast } from '@/components/ui';

export const PaymentResultPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const transactionId = searchParams.get('transaction_id');
  const navigate = useNavigate();
  const { success, error } = useToast();
  const clearCart = useCartStore((s) => s.clearCart);
  const [status, setStatus] = useState<'loading' | 'completed' | 'failed' | 'pending'>('loading');

  useEffect(() => {
    if (!transactionId) {
      setStatus('failed');
      return;
    }

    let attempts = 0;
    const maxAttempts = 20;

    const poll = async () => {
      try {
        const result = await paymentService.getShamCashStatus(transactionId);
        if (result.status === 'completed') {
          setStatus('completed');
          clearCart();
          success('تم الدفع بنجاح', 'شكراً لطلبك');
          return;
        }
        if (result.status === 'failed') {
          setStatus('failed');
          error('فشلت عملية الدفع', 'يرجى المحاولة مرة أخرى');
          return;
        }
        attempts += 1;
        if (attempts < maxAttempts) {
          setTimeout(poll, 3000);
        } else {
          setStatus('pending');
        }
      } catch {
        setStatus('failed');
        error('تعذّر التحقق من حالة الدفع', 'تواصل مع الدعم');
      }
    };

    poll();
  }, [transactionId, clearCart, success, error]);

  return (
    <div className="mx-auto max-w-md py-16 text-center">
      {status === 'loading' && (
        <>
          <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-green-600" />
          <h1 className="text-xl font-bold">جاري التحقق من الدفع...</h1>
        </>
      )}
      {status === 'completed' && (
        <>
          <CheckCircle className="mx-auto mb-4 h-12 w-12 text-green-600" />
          <h1 className="text-xl font-bold text-green-700">تم الدفع بنجاح</h1>
          <button
            onClick={() => navigate('/home')}
            className="mt-6 rounded-lg bg-green-600 px-6 py-2 text-white hover:bg-green-700"
          >
            العودة للرئيسية
          </button>
        </>
      )}
      {status === 'failed' && (
        <>
          <XCircle className="mx-auto mb-4 h-12 w-12 text-red-600" />
          <h1 className="text-xl font-bold text-red-700">فشل الدفع</h1>
          <button
            onClick={() => navigate('/checkout')}
            className="mt-6 rounded-lg bg-gray-800 px-6 py-2 text-white hover:bg-gray-900"
          >
            العودة للدفع
          </button>
        </>
      )}
      {status === 'pending' && (
        <>
          <Loader2 className="mx-auto mb-4 h-12 w-12 text-amber-500" />
          <h1 className="text-xl font-bold">الدفع قيد المعالجة</h1>
          <p className="mt-2 text-sm text-gray-500">سنُعلمك عند اكتمال التأكيد</p>
        </>
      )}
    </div>
  );
};
