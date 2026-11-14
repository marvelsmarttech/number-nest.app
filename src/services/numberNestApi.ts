import {
  Country,
  Service,
  VirtualNumberOrder,
  WalletTransaction,
  SMSMessage,
  AppNotification,
} from '../types';
import { apiRequest, isBackendConfigured, LaravelApiResponse } from './apiClient';

/**
 * NumberNest Laravel 12 REST & Reverb WebSocket Integration Contract
 * -------------------------------------------------------------------
 * All customer-facing endpoints and real-time Echo/Reverb channel hooks live here.
 * When VITE_API_BASE_URL is not configured, payment/order/wallet actions return
 * a non-mutating "pending_verification" status so the UI displays
 * "Waiting for payment verification..." without simulating backend settlement.
 */

export const LARAVEL_ENDPOINTS = {
  countries: '/api/v1/catalog/countries',
  services: '/api/v1/catalog/services',
  orders: '/api/v1/orders',
  orderDetail: (id: string) => `/api/v1/orders/${id}`,
  orderExtend: (id: string) => `/api/v1/orders/${id}/extend`,
  orderRelease: (id: string) => `/api/v1/orders/${id}/release`,
  orderMessages: (id: string) => `/api/v1/orders/${id}/messages`,
  walletBalance: '/api/v1/wallet',
  walletDeposit: '/api/v1/wallet/deposit',
  walletWithdraw: '/api/v1/wallet/withdraw',
  walletRefund: '/api/v1/wallet/refund',
  walletTransferReferral: '/api/v1/wallet/referral-transfer',
  walletTransactions: '/api/v1/wallet/transactions',
  notifications: '/api/v1/notifications',
  notificationRead: (id: string) => `/api/v1/notifications/${id}/read`,
  notificationsReadAll: '/api/v1/notifications/read-all',
  notificationDelete: (id: string) => `/api/v1/notifications/${id}`,
} as const;

export interface CreateOrderPayload {
  countryId: string;
  countryCode: string;
  serviceId: string;
  quantity: number;
  paymentMethod?: string;
}

export interface PendingVerificationResult {
  status: 'waiting_for_payment_verification';
  message: string;
  referenceId?: string;
}

export interface DepositPayload {
  amountUsd: number;
  gateway: 'paystack' | 'flutterwave' | 'stripe' | 'crypto' | 'bank_transfer';
  currency: string;
  reference?: string;
}

export interface WithdrawalPayload {
  amountUsd: number;
  method: string;
  destination: string;
}

export interface RefundPayload {
  orderId: string;
  reason: string;
}

export const WAITING_PAYMENT_VERIFICATION_MESSAGE = 'Waiting for payment verification...';
export const WAITING_INCOMING_SMS_MESSAGE = 'Waiting for incoming SMS...';

export const numberNestApi = {
  catalog: {
    listCountries: (signal?: AbortSignal) =>
      apiRequest<Country[]>(LARAVEL_ENDPOINTS.countries, { method: 'GET', signal }),
    listServices: (signal?: AbortSignal) =>
      apiRequest<Service[]>(LARAVEL_ENDPOINTS.services, { method: 'GET', signal }),
  },

  orders: {
    list: (signal?: AbortSignal) =>
      apiRequest<VirtualNumberOrder[]>(LARAVEL_ENDPOINTS.orders, { method: 'GET', signal }),

    async createCheckout(
      payload: CreateOrderPayload
    ): Promise<LaravelApiResponse<PendingVerificationResult | VirtualNumberOrder>> {
      if (!isBackendConfigured()) {
        return {
          success: true,
          message: WAITING_PAYMENT_VERIFICATION_MESSAGE,
          data: {
            status: 'waiting_for_payment_verification',
            message: WAITING_PAYMENT_VERIFICATION_MESSAGE,
          },
        };
      }
      return apiRequest<VirtualNumberOrder>(LARAVEL_ENDPOINTS.orders, {
        method: 'POST',
        body: payload,
      });
    },

    extendRental: (orderId: string) =>
      apiRequest<{ expiresAt: string }>(LARAVEL_ENDPOINTS.orderExtend(orderId), {
        method: 'POST',
      }),

    releaseNumber: (orderId: string) =>
      apiRequest<{ released: boolean }>(LARAVEL_ENDPOINTS.orderRelease(orderId), {
        method: 'POST',
      }),

    fetchMessages: (orderId: string, signal?: AbortSignal) =>
      apiRequest<SMSMessage[]>(LARAVEL_ENDPOINTS.orderMessages(orderId), {
        method: 'GET',
        signal,
      }),
  },

  wallet: {
    listTransactions: (signal?: AbortSignal) =>
      apiRequest<WalletTransaction[]>(LARAVEL_ENDPOINTS.walletTransactions, {
        method: 'GET',
        signal,
      }),

    async submitDeposit(payload: DepositPayload): Promise<LaravelApiResponse<PendingVerificationResult>> {
      if (!isBackendConfigured()) {
        return {
          success: true,
          message: WAITING_PAYMENT_VERIFICATION_MESSAGE,
          data: {
            status: 'waiting_for_payment_verification',
            message: WAITING_PAYMENT_VERIFICATION_MESSAGE,
            referenceId: payload.reference,
          },
        };
      }
      return apiRequest<PendingVerificationResult>(LARAVEL_ENDPOINTS.walletDeposit, {
        method: 'POST',
        body: payload,
      });
    },

    async submitWithdrawal(
      payload: WithdrawalPayload
    ): Promise<LaravelApiResponse<PendingVerificationResult>> {
      if (!isBackendConfigured()) {
        return {
          success: true,
          message: WAITING_PAYMENT_VERIFICATION_MESSAGE,
          data: {
            status: 'waiting_for_payment_verification',
            message: WAITING_PAYMENT_VERIFICATION_MESSAGE,
          },
        };
      }
      return apiRequest<PendingVerificationResult>(LARAVEL_ENDPOINTS.walletWithdraw, {
        method: 'POST',
        body: payload,
      });
    },

    async submitRefund(payload: RefundPayload): Promise<LaravelApiResponse<PendingVerificationResult>> {
      if (!isBackendConfigured()) {
        return {
          success: true,
          message: WAITING_PAYMENT_VERIFICATION_MESSAGE,
          data: {
            status: 'waiting_for_payment_verification',
            message: WAITING_PAYMENT_VERIFICATION_MESSAGE,
          },
        };
      }
      return apiRequest<PendingVerificationResult>(LARAVEL_ENDPOINTS.walletRefund, {
        method: 'POST',
        body: payload,
      });
    },
  },

  notifications: {
    list: (signal?: AbortSignal) =>
      apiRequest<AppNotification[]>(LARAVEL_ENDPOINTS.notifications, { method: 'GET', signal }),
    markRead: (id: string) =>
      apiRequest<{ read: boolean }>(LARAVEL_ENDPOINTS.notificationRead(id), { method: 'PATCH' }),
    markAllRead: () =>
      apiRequest<{ updated: boolean }>(LARAVEL_ENDPOINTS.notificationsReadAll, { method: 'POST' }),
    remove: (id: string) =>
      apiRequest<{ deleted: boolean }>(LARAVEL_ENDPOINTS.notificationDelete(id), {
        method: 'DELETE',
      }),
  },
};

/**
 * Laravel Reverb Real-Time SMS Channel Hook
 * -----------------------------------------
 * Connects to Echo private channel `orders.{orderId}` once backend Echo client
 * is mounted on `window.Echo`. Never fabricates or emits synthetic SMS payloads.
 */
export interface SmsChannelSubscription {
  channelName: string;
  unsubscribe: () => void;
}

export function subscribeToOrderSmsChannel(
  orderId: string,
  onSmsReceived: (message: SMSMessage) => void
): SmsChannelSubscription {
  const channelName = `orders.${orderId}`;
  const maybeEcho = (window as unknown as {
    Echo?: {
      private: (ch: string) => {
        listen: (evt: string, cb: (payload: { sms: SMSMessage }) => void) => void;
        stopListening: (evt: string) => void;
      };
      leave: (ch: string) => void;
    };
  }).Echo;

  if (maybeEcho) {
    const channel = maybeEcho.private(channelName);
    channel.listen('.SmsMessageReceived', (payload) => {
      if (payload?.sms) {
        onSmsReceived(payload.sms);
      }
    });
    return {
      channelName,
      unsubscribe: () => {
        channel.stopListening('.SmsMessageReceived');
        maybeEcho.leave(channelName);
      },
    };
  }

  return {
    channelName,
    unsubscribe: () => {
      // No-op until Laravel Echo / Reverb is initialized
    },
  };
}
