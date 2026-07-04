import React, { useCallback, useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Download, X } from 'lucide-react';
import {
  paymentService,
  resolveShamCashQrUrl,
  type ShamCashInitiateResponse,
} from '@/services/paymentService';
import { useCartStore } from '@/stores/cartStore';
import { Spinner, useToast } from '@/components/ui';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '@/utils/currency';

interface ShamCashPaymentModalProps {
  open: boolean;
  payment: ShamCashInitiateResponse | null;
  onClose: () => void;
}

export const ShamCashPaymentModal: React.FC<ShamCashPaymentModalProps> = ({
  open,
  payment,
  onClose,
}) => {
  const { success, error } = useToast();
  const clearCart = useCartStore((s) => s.clearCart);
  const navigate = useNavigate();
  const [polling, setPolling] = useState(false);
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);

  const pollPaymentStatus = useCallback(
    async (manual = false) => {
      if (!payment?.transaction_id) return;

      if (manual) setChecking(true);
      try {
        const status = await paymentService.getShamCashStatus(payment.transaction_id);
        if (status.status === 'completed') {
          clearCart();
          success('تم الدفع بنجاح عبر شام كاش', 'شكراً لك');
          onClose();
          navigate('/home');
        } else if (status.status === 'failed') {
          error('فشلت عملية الدفع', 'حاول مرة أخرى أو اختر طريقة دفع أخرى');
          setPolling(false);
        }
      } catch {
        if (manual) {
          error('تعذّر التحقق من حالة الدفع', 'حاول مرة أخرى بعد لحظات');
        }
      } finally {
        if (manual) setChecking(false);
      }
    },
    [payment?.transaction_id, clearCart, success, error, onClose, navigate]
  );

  useEffect(() => {
    if (!open || !payment?.transaction_id) return;

    setPolling(true);
    const interval = setInterval(() => {
      void pollPaymentStatus();
    }, 3000);

    return () => clearInterval(interval);
  }, [open, payment?.transaction_id, pollPaymentStatus]);

  if (!open || !payment) return null;

  const qrImageUrl = resolveShamCashQrUrl(payment);
  const codeToCopy =
    payment.qr_code &&
    !payment.qr_code.startsWith('http') &&
    !payment.qr_code.startsWith('/') &&
    !payment.qr_code.startsWith('data:')
      ? payment.qr_code
      : payment.transaction_id;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      error('تعذّر نسخ الكود', 'حاول مرة أخرى');
    }
  };

  const handleDownloadImage = () => {
    const link = document.createElement('a');
    link.href = qrImageUrl;
    link.download = `sham-cash-qr-${payment.transaction_id}.png`;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sham-cash-payment-title"
    >
      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-light-bg shadow-2xl dark:bg-gray-950">
        <button
          type="button"
          onClick={onClose}
          className="absolute left-4 top-4 z-10 rounded-full p-1 text-light-secondaryText transition-colors hover:bg-light-border hover:text-light-heading dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
          aria-label="إغلاق"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="border-b border-light-border px-6 pb-4 pt-6 text-center dark:border-gray-800">
          <h2
            id="sham-cash-payment-title"
            className="text-lg font-bold text-light-heading dark:text-gray-100"
          >
            الدفع عبر شام كاش
          </h2>
          <p className="mt-1 text-sm text-light-secondaryText dark:text-gray-400">
            المبلغ:{' '}
            <span className="font-semibold text-light-price dark:text-[#6EE7E7]">
              {formatPrice(payment.amount)}
            </span>
          </p>
        </div>

        <div className="space-y-5 px-6 py-6">
          <p className="text-center text-sm leading-relaxed text-light-text dark:text-gray-300">
            يرجى مسح رمز QR عبر تطبيق شام كاش لإتمام عملية الدفع، ثم انتظر تأكيد العملية.
          </p>

          <div className="overflow-hidden rounded-3xl bg-black shadow-lg">
            <img
              src={qrImageUrl}
              alt="رمز QR للدفع عبر شام كاش"
              className="mx-auto w-full max-w-[280px] object-contain"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void handleCopyCode()}
              className="flex items-center justify-center gap-2 rounded-lg border border-light-border bg-light-bg px-3 py-2.5 text-sm font-medium text-light-heading transition-colors hover:border-green-500/50 hover:bg-green-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:border-green-500/40 dark:hover:bg-green-900/20"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="text-green-600 dark:text-green-400">تم النسخ!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-light-icon dark:text-gray-400" />
                  <span>نسخ الكود</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadImage}
              className="flex items-center justify-center gap-2 rounded-lg border border-light-border bg-light-bg px-3 py-2.5 text-sm font-medium text-light-heading transition-colors hover:border-[#6EE7E7]/50 hover:bg-[#6EE7E7]/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:border-[#6EE7E7]/40 dark:hover:bg-[#6EE7E7]/10"
            >
              <Download className="h-4 w-4 text-light-icon dark:text-gray-400" />
              <span>تنزيل الصورة</span>
            </button>
          </div>

          <div className="space-y-1 text-center">
            <p className="text-xs text-light-secondaryText dark:text-gray-500">رقم العملية</p>
            <p className="break-all font-mono text-sm tracking-wide text-light-heading dark:text-white">
              {payment.transaction_id}
            </p>
          </div>

          <div className="rounded-xl border border-light-border bg-light-bg/80 p-4 dark:border-gray-800 dark:bg-gray-900/60">
            {polling && (
              <div className="mb-3 flex items-center justify-center gap-2 text-sm text-light-secondaryText dark:text-gray-400">
                <Spinner size="sm" className="text-green-600" />
                <span>في انتظار تأكيد الدفع...</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => void pollPaymentStatus(true)}
              disabled={checking}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#6EE7E7] to-[#A78BFA] py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checking ? (
                <>
                  <Spinner size="sm" className="text-white" />
                  <span>جاري التحقق...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  <span>لقد دفعت</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
