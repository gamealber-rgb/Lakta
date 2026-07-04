import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Phone,
  User,
  FileText,
  ChevronLeft,
  CheckCircle,
  MessageCircle,
  Wallet,
  Banknote,
} from 'lucide-react';
import { useCartStore } from '@/stores/cartStore';
import { useToast } from '@/components/ui';
import { generateWhatsAppLink } from '@/utils/whatsapp';
import type { CheckoutFormData } from '@/utils/whatsapp';
import { paymentService, type PaymentMethod } from '@/services/paymentService';
import { ShamCashPaymentModal } from '@/components/payments/ShamCashPaymentModal';
import type { ShamCashInitiateResponse } from '@/services/paymentService';
import { formatPrice, qualifiesForFreeShipping } from '@/utils/currency';
import { getFreeShippingMessage } from '@/utils/shipping';

const WHATSAPP_CONFIG = {
  phoneNumber: '963947328800',
  storeName: 'لقطة',
};

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { success, error } = useToast();
  const total = getTotalPrice();
  const freeShipping = qualifiesForFreeShipping(total);

  const [formData, setFormData] = useState<CheckoutFormData>({
    fullName: '',
    phone: '',
    address: '',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shamCashPayment, setShamCashPayment] = useState<ShamCashInitiateResponse | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="w-16 h-16 text-light-icon dark:text-dark-heading mx-auto mb-4" />
        <h2 className="text-xl font-bold text-light-heading dark:text-dark-heading mb-2">السلة فارغة</h2>
        <p className="text-light-secondaryText dark:text-dark-text mb-4">أضف منتجات إلى السلة أولاً</p>
        <button
          onClick={() => navigate('/products')}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#6EE7E7] to-[#A78BFA] text-white rounded-lg font-medium hover:opacity-90 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 rotate-180" />
          <span>تصفح المنتجات</span>
        </button>
      </div>
    );
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = (): boolean => {
    if (!formData.fullName.trim()) {
      error('يرجى إدخال الاسم الكامل', 'حقل مطلوب');
      return false;
    }
    if (!formData.phone.trim()) {
      error('يرجى إدخال رقم الهاتف', 'حقل مطلوب');
      return false;
    }
    if (!formData.address.trim()) {
      error('يرجى إدخال العنوان', 'حقل مطلوب');
      return false;
    }
    const phoneRegex = /^[\d\s+()-]{10,}$/;
    if (!phoneRegex.test(formData.phone)) {
      error('يرجى إدخال رقم هاتف صحيح', 'رقم غير صالح');
      return false;
    }
    return true;
  };

  const handleCodSubmit = () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const whatsappLink = generateWhatsAppLink(formData, items, total, WHATSAPP_CONFIG);
      clearCart();
      window.open(whatsappLink, '_blank');
      success('تم تحويلك إلى واتساب لإتمام الطلب', 'تم بنجاح');
      setTimeout(() => navigate('/home'), 1000);
    } catch {
      error('حدث خطأ أثناء إنشاء الطلب', 'حاول مرة أخرى');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleShamCashSubmit = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const response = await paymentService.initiateShamCash({
        items: items.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
          unit_price: item.price,
        })),
        customer_name: formData.fullName,
        customer_phone: formData.phone,
        customer_address: formData.address,
        notes: formData.notes || undefined,
      });

      setShamCashPayment(response);
      setShowPaymentModal(true);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'فشل بدء عملية الدفع عبر شام كاش';
      error(message, 'حاول مرة أخرى');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (paymentMethod === 'sham_cash') {
      handleShamCashSubmit();
    } else {
      handleCodSubmit();
    }
  };

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/cart')}
        className="flex items-center gap-2 text-light-secondaryText dark:text-dark-text hover:text-light-heading dark:hover:text-dark-heading transition-colors"
      >
        <ChevronLeft className="w-5 h-5 rotate-180" />
        <span>العودة للسلة</span>
      </button>

      <h1 className="text-2xl font-bold text-light-heading dark:text-dark-heading">إتمام الطلب</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-light-bg dark:bg-dark-bg rounded-lg shadow-sm border border-light-border dark:border-dark-border p-6">
            <h2 className="text-lg font-bold text-light-heading dark:text-dark-heading mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-light-heading dark:text-dark-heading" />
              <span>بيانات العميل</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-light-text dark:text-dark-text mb-1">
                  الاسم الكامل *
                </label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-light-icon dark:text-dark-heading" />
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="الاسم الكامل"
                    className="w-full pr-10 pl-4 py-3 border border-light-border dark:border-dark-border dark:bg-dark-bg dark:text-dark-text rounded-lg focus:outline-none focus:ring-2 focus:ring-light-heading focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-light-text dark:text-dark-text mb-1">
                  رقم الهاتف *
                </label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-light-icon dark:text-dark-heading" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="0900000000"
                    className="w-full pr-10 pl-4 py-3 border border-light-border dark:border-dark-border dark:bg-dark-bg dark:text-dark-text rounded-lg focus:outline-none focus:ring-2 focus:ring-light-heading focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-light-text dark:text-dark-text mb-1">
                  العنوان *
                </label>
                <div className="relative">
                  <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-light-icon dark:text-dark-heading" />
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="المدينة، الحي، اسم الشارع"
                    className="w-full pr-10 pl-4 py-3 border border-light-border dark:border-dark-border dark:bg-dark-bg dark:text-dark-text rounded-lg focus:outline-none focus:ring-2 focus:ring-light-heading focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-light-text dark:text-dark-text mb-1">
                  ملاحظات (اختياري)
                </label>
                <div className="relative">
                  <FileText className="absolute right-3 top-3 w-5 h-5 text-light-icon dark:text-dark-heading" />
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="أي ملاحظات إضافية على طلبك..."
                    rows={3}
                    className="w-full pr-10 pl-4 py-3 border border-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-light-bg dark:bg-dark-bg rounded-lg shadow-sm border border-light-border dark:border-dark-border p-6">
            <h2 className="text-lg font-bold text-light-heading dark:text-dark-heading mb-4">
              طريقة الدفع
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`flex items-center gap-3 rounded-lg border p-4 text-right transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-green-600 bg-green-50 dark:bg-green-900/20'
                    : 'border-light-border dark:border-dark-border hover:border-green-300'
                }`}
              >
                <Banknote className="h-6 w-6 text-green-600" />
                <div>
                  <p className="font-medium text-light-heading dark:text-dark-heading">دفع عند الاستلام</p>
                  <p className="text-xs text-light-secondaryText dark:text-dark-text">تأكيد عبر واتساب</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('sham_cash')}
                className={`flex items-center gap-3 rounded-lg border p-4 text-right transition-colors ${
                  paymentMethod === 'sham_cash'
                    ? 'border-green-600 bg-green-50 dark:bg-green-900/20'
                    : 'border-light-border dark:border-dark-border hover:border-green-300'
                }`}
              >
                <Wallet className="h-6 w-6 text-green-600" />
                <div>
                  <p className="font-medium text-light-heading dark:text-dark-heading">شام كاش</p>
                  <p className="text-xs text-light-secondaryText dark:text-dark-text">دفع إلكتروني آمن</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-light-bg dark:bg-dark-bg rounded-lg shadow-sm border border-light-border dark:border-dark-border p-6 sticky top-20">
            <h2 className="text-lg font-bold text-light-heading dark:text-dark-heading mb-4">ملخص الطلب</h2>

            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 pb-3 border-b border-light-border dark:border-dark-border last:border-0">
                  <div className="w-16 h-16 bg-light-border dark:bg-dark-border rounded-lg overflow-hidden flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-light-text dark:text-dark-text truncate">{item.name}</p>
                    <p className="text-xs text-light-secondaryText dark:text-dark-text">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-light-text dark:text-dark-text">
                    {formatPrice(item.quantity * item.price)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-light-border dark:border-dark-border pt-4 space-y-2">
              <div className="flex items-center justify-between text-light-secondaryText dark:text-dark-text">
                <span>المجموع الفرعي</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex items-center justify-between text-light-secondaryText dark:text-dark-text">
                <span>الشحن</span>
                <span
                  className={
                    freeShipping
                      ? 'text-green-600 dark:text-green-500 font-medium'
                      : 'text-light-secondaryText dark:text-dark-text'
                  }
                >
                  {freeShipping ? 'مجاني' : 'حسب الطلب'}
                </span>
              </div>
              {freeShipping ? (
                <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300">
                  تم تفعيل الشحن المجاني على طلبك
                </div>
              ) : (
                <p className="text-xs text-light-secondaryText dark:text-dark-text">
                  {getFreeShippingMessage(total)}
                </p>
              )}
              <div className="border-t border-light-border dark:border-dark-border pt-2 flex items-center justify-between">
                <span className="font-bold text-light-heading dark:text-dark-heading">المجموع الكلي</span>
                <span className="text-xl font-bold text-light-price dark:text-dark-link">{formatPrice(total)}</span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`w-full mt-6 flex items-center justify-center gap-2 py-3 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                paymentMethod === 'sham_cash'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {paymentMethod === 'sham_cash' ? (
                <>
                  <Wallet className="w-5 h-5" />
                  <span>{isSubmitting ? 'جاري التحضير...' : 'الدفع عبر شام كاش'}</span>
                </>
              ) : (
                <>
                  <MessageCircle className="w-5 h-5" />
                  <span>{isSubmitting ? 'جاري التحويل...' : 'تأكيد الطلب عبر واتساب'}</span>
                </>
              )}
            </button>

            <p className="text-xs text-light-secondaryText dark:text-dark-text text-center mt-3">
              {paymentMethod === 'sham_cash'
                ? 'سيظهر رمز QR لإتمام الدفع عبر تطبيق شام كاش'
                : 'سيتم تحويلك إلى واتساب لإرسال تفاصيل الطلب'}
            </p>
          </div>
        </div>
      </div>

      <ShamCashPaymentModal
        open={showPaymentModal}
        payment={shamCashPayment}
        onClose={() => setShowPaymentModal(false)}
      />
    </div>
  );
};
