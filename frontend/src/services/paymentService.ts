import api from './api';

export type PaymentMethod = 'cod' | 'sham_cash';

/** Static Sham Cash merchant QR served from the storefront public folder. */
export const SHAM_CASH_QR_IMAGE_PATH = '/assets/images/payment/sham-cash-qr.png';

export interface CheckoutItemPayload {
  product_id: number;
  quantity: number;
  unit_price: number;
}

export interface ShamCashInitiatePayload {
  items: CheckoutItemPayload[];
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  notes?: string;
}

export interface ShamCashInitiateResponse {
  transaction_id: string;
  amount: number;
  currency: string;
  redirect_url?: string | null;
  qr_code?: string | null;
  qr_code_url?: string | null;
  status: string;
}

export interface PaymentStatusResponse {
  transaction_id: string;
  status: 'pending' | 'completed' | 'failed' | string;
  amount: number;
  currency: string;
  redirect_url?: string | null;
  qr_code?: string | null;
  qr_code_url?: string | null;
  paid_at?: string | null;
  order_ids: number[];
}

export function resolveShamCashQrUrl(payment?: {
  qr_code_url?: string | null;
  qr_code?: string | null;
} | null): string {
  return payment?.qr_code_url || payment?.qr_code || SHAM_CASH_QR_IMAGE_PATH;
}

export const paymentService = {
  async initiateShamCash(payload: ShamCashInitiatePayload): Promise<ShamCashInitiateResponse> {
    const response = await api.post<ShamCashInitiateResponse>(
      '/api/payments/sham-cash/initiate',
      payload
    );
    return response.data;
  },

  async getShamCashStatus(transactionId: string): Promise<PaymentStatusResponse> {
    const response = await api.get<PaymentStatusResponse>(
      `/api/payments/sham-cash/status/${transactionId}`
    );
    return response.data;
  },
};
