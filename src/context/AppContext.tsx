import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Country,
  Service,
  VirtualNumberOrder,
  WalletTransaction,
  UserProfile,
  AppNotification,
  TeamMember,
  TeamActivityLog,
  CouponPromo,
  SupportTicket,
  WhiteLabelConfig,
  RefundRequest,
  FaqItem,
  PrivacySettings,
  OrderTimelineEvent,
} from '../types';
import { authApi } from '../services/authApi';
import { numberNestApi, WAITING_PAYMENT_VERIFICATION_MESSAGE } from '../services/numberNestApi';
import {
  COUNTRIES_DATA,
  SERVICES_DATA,
  INITIAL_ORDERS,
  INITIAL_TRANSACTIONS,
  FAQS_DATA,
  INITIAL_USER_SESSIONS,
  INITIAL_LOGIN_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_TEAM_LOGS,
  INITIAL_COUPONS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_WHITELABEL_CONFIG,
} from '../data/mockData';

export interface CarrierRouteOption {
  id: string;
  key: '5sim' | 'sms_activate' | 'sms_man' | 'grizzly_sms';
  name: string;
  latencyMs: number;
  successRate24h: number;
}

const DEFAULT_CARRIER_ROUTES: CarrierRouteOption[] = [
  { id: 'rt_5sim', key: '5sim', name: '5SIM Direct Carrier', latencyMs: 145, successRate24h: 99.6 },
  { id: 'rt_sms_act', key: 'sms_activate', name: 'SMS-Activate Global', latencyMs: 172, successRate24h: 99.2 },
  { id: 'rt_sms_man', key: 'sms_man', name: 'SMS-Man Backup', latencyMs: 198, successRate24h: 98.7 },
  { id: 'rt_grizzly', key: 'grizzly_sms', name: 'GrizzlySMS Premium', latencyMs: 164, successRate24h: 99.1 },
];

export interface Toast {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

interface AppContextType {
  currentView: string;
  setCurrentView: (view: string) => void;
  user: UserProfile;
  countries: Country[];
  services: Service[];
  orders: VirtualNumberOrder[];
  transactions: WalletTransaction[];
  providers: CarrierRouteOption[];
  toasts: Toast[];

  // Modals
  isBuyModalOpen: boolean;
  setIsBuyModalOpen: (open: boolean) => void;
  buyModalInitialStep: 1 | 2 | 3 | 4;
  setBuyModalInitialStep: (step: 1 | 2 | 3 | 4) => void;
  openBuyModal: (step?: 1 | 2 | 3 | 4, quantity?: number) => void;
  isWalletModalOpen: boolean;
  setIsWalletModalOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalMode: 'login' | 'register' | 'forgot' | 'reset' | 'verify' | '2fa';
  setAuthModalMode: (mode: 'login' | 'register' | 'forgot' | 'reset' | 'verify' | '2fa') => void;
  isNotificationOpen: boolean;
  setIsNotificationOpen: (open: boolean) => void;

  // Selections
  selectedCountry: Country | null;
  setSelectedCountry: (c: Country | null) => void;
  selectedService: Service | null;
  setSelectedService: (s: Service | null) => void;
  selectedQuantity: number;
  setSelectedQuantity: (q: number) => void;
  selectedProviderKey: 'auto' | '5sim' | 'sms_activate' | 'sms_man' | 'grizzly_sms';
  setSelectedProviderKey: (k: 'auto' | '5sim' | 'sms_activate' | 'sms_man' | 'grizzly_sms') => void;

  // Core Actions
  buyNumber: (
    country: Country,
    service: Service,
    preferredProvider?: '5sim' | 'sms_activate' | 'sms_man' | 'grizzly_sms',
    quantity?: number,
    paymentMethod?: string
  ) => { success: boolean; pendingVerification?: boolean; order?: VirtualNumberOrder; error?: string; message?: string };
  releaseNumber: (orderId: string) => void;
  completeOrder: (orderId: string) => void;
  extendNumberRental: (orderId: string) => void;
  deleteSmsMessage: (orderId: string, smsId: string) => void;
  fundWallet: (amount: number, gatewayId: 'stripe' | 'paystack' | 'flutterwave' | 'crypto', currency?: string, ref?: string) => void;
  requestWithdrawal: (amount: number, method: string, addressOrAccount: string) => boolean;
  refundRequests: RefundRequest[];
  submitRefundRequest: (orderId: string, reason: string) => void;

  // User Profile & Auth
  isAuthenticated: boolean;
  pendingAuthEmail: string | null;
  login: (email: string, pass: string, remember?: boolean) => boolean;
  socialLoginPlaceholder: (provider: 'google' | 'apple') => void;
  register: (name: string, email: string, pass: string) => void;
  logout: () => void;
  verify2FA: (code: string, trustDevice?: boolean) => boolean;
  requestPasswordReset: (email: string) => void;
  confirmPasswordReset: (newPass: string, resetToken?: string) => void;
  verifyEmailCode: (code: string) => boolean;
  resendVerificationEmail: () => void;
  changePassword: (currentPass: string, newPass: string) => boolean;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  updatePrivacySettings: (updates: Partial<PrivacySettings>) => void;
  terminateSession: (sessionId: string) => void;
  toggleTrustedSession: (sessionId: string) => void;
  renameSession: (sessionId: string, deviceName: string) => void;
  revokeAllTrustedDevices: () => void;
  terminateAllOtherSessions: () => void;
  exportUserData: () => void;
  deleteAccount: () => void;
  toggleTwoFactor: () => void;
  enableTwoFactorWithSetup: (code: string) => boolean;
  regenerateRecoveryCodes: () => void;

  // Notifications
  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  unreadNotificationCount: number;

  // Enterprise & Teams
  teamMembers: TeamMember[];
  addTeamMember: (name: string, email: string, role: TeamMember['role'], spendLimit: number) => void;
  removeTeamMember: (id: string) => void;
  updateTeamMemberRole: (id: string, role: TeamMember['role']) => void;
  teamActivityLogs: TeamActivityLog[];
  fundSharedTeamWallet: (amount: number) => void;

  // Coupons & Promos
  coupons: CouponPromo[];
  activeCoupon: CouponPromo | null;
  applyCoupon: (code: string) => { valid: boolean; discountPercent: number; message: string };
  createCoupon: (code: string, discount: number, maxUses: number, validUntil: string) => void;

  // Support & Live Chat
  supportTickets: SupportTicket[];
  createSupportTicket: (subject: string, category: SupportTicket['category'], message: string, priority: SupportTicket['priority']) => void;
  sendTicketMessage: (ticketId: string, message: string) => void;

  // White Label / Reseller
  whiteLabelConfig: WhiteLabelConfig;
  updateWhiteLabelConfig: (updates: Partial<WhiteLabelConfig>) => void;

  // Localization & Theme
  language: 'en' | 'fr' | 'es' | 'ar';
  setLanguage: (lang: 'en' | 'fr' | 'es' | 'ar') => void;
  theme: 'dark' | 'light' | 'system';
  setTheme: (theme: 'dark' | 'light' | 'system') => void;

  // AI & Favorites & Recents
  pinnedFavorites: string[];
  togglePinFavorite: (serviceId: string) => void;
  pinnedCountries: string[];
  togglePinCountry: (countryCode: string) => void;
  recentlyUsedServiceIds: string[];
  recentlyUsedCountryIds: string[];
  recentPairs: Array<{ countryId: string; serviceId: string }>;

  // Admin and CMS
  updateCountryConfig: (countryId: string, updates: Partial<Country>) => void;
  addCountry: (country: Omit<Country, 'id'>) => void;
  deleteCountry: (countryId: string) => void;
  updateServiceConfig: (serviceId: string, updates: Partial<Service>) => void;
  addService: (service: Omit<Service, 'id'>) => void;
  deleteService: (serviceId: string) => void;
  faqs: FaqItem[];
  addFaq: (q: string, a: string) => void;
  updateFaq: (index: number, q: string, a: string) => void;
  removeFaq: (index: number) => void;
  activeNumberCount: number;

  // Utility
  copyToClipboard: (text: string, label?: string) => void;
  addToast: (type: 'success' | 'info' | 'warning' | 'error', title: string, message: string) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_ORDERS_KEY = 'numbernest_orders_v2';
const LOCAL_STORAGE_USER_KEY = 'numbernest_user_v2';
const LOCAL_STORAGE_TRANSACTIONS_KEY = 'numbernest_transactions_v2';
const LOCAL_STORAGE_NOTIFS_KEY = 'numbernest_notifs_v2';
const LOCAL_STORAGE_TICKETS_KEY = 'numbernest_tickets_v2';

const LOCAL_STORAGE_AUTH_KEY = 'numbernest_auth_v2';

const DEFAULT_RECOVERY_CODES = [
  'NN84-2910',
  'NN37-6402',
  'NN51-8834',
  'NN19-4725',
  'NN62-9108',
  'NN73-5541',
];

const DEFAULT_USER: UserProfile = {
  id: 'usr_premium_77',
  name: 'Alexander Wright',
  username: 'alex_wright',
  email: 'alex.wright@buildscale.io',
  emailVerified: true,
  phone: '+1 (415) 555-0199',
  country: 'United States',
  avatarUrl: '/src/assets/images/avatar_engineer_user_1794490725626.jpg',
  walletBalance: 48.50,
  role: 'user',
  twoFactorEnabled: true,
  twoFactorSecret: 'JBSWY3DPEHPK3PXP',
  recoveryCodes: DEFAULT_RECOVERY_CODES,
  passwordLastChangedAt: '14 days ago',
  preferredLanguage: 'en',
  preferredCurrency: 'USD',
  theme: 'dark',
  referralCode: 'NEST-VIP-994',
  referralEarnings: 124.50,
  activeOrdersCount: 1,
  sessions: INITIAL_USER_SESSIONS,
  loginHistory: INITIAL_LOGIN_HISTORY,
  notificationSettings: {
    smsAlerts: true,
    emailAlerts: true,
    marketingPromo: false,
    securityLogin: true,
  },
  privacySettings: {
    profileVisibility: 'team',
    showOnReferralLeaderboard: true,
    maskOtpInNotifications: false,
    maskPhoneOnReceipts: false,
    require2FAForWithdrawals: true,
    analyticsOptOut: false,
    marketingPersonalization: false,
    autoDeleteSmsDays: 30,
  },
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<string>('home');
  const [countries, setCountries] = useState<Country[]>(COUNTRIES_DATA);
  const [services, setServices] = useState<Service[]>(SERVICES_DATA);
  const [providers] = useState<CarrierRouteOption[]>(DEFAULT_CARRIER_ROUTES);
  const [selectedProviderKey, setSelectedProviderKey] = useState<'auto' | '5sim' | 'sms_activate' | 'sms_man' | 'grizzly_sms'>('auto');

  // Modals
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false);
  const [buyModalInitialStep, setBuyModalInitialStep] = useState<1 | 2 | 3 | 4>(1);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot' | 'reset' | 'verify' | '2fa'>('login');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Selections
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(COUNTRIES_DATA[0]);
  const [selectedService, setSelectedService] = useState<Service | null>(SERVICES_DATA[0]);
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1);

  const openBuyModal = (step: 1 | 2 | 3 | 4 = 1, quantity?: number) => {
    if (quantity !== undefined) {
      setSelectedQuantity(Math.max(1, quantity));
    }
    setBuyModalInitialStep(step);
    setIsBuyModalOpen(true);
  };

  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_AUTH_KEY);
    return saved === null ? true : saved === 'true';
  });
  const [pendingAuthEmail, setPendingAuthEmail] = useState<string | null>(null);
  const [pendingRememberMe, setPendingRememberMe] = useState<boolean>(true);

  // Theme & Language
  const [language, setLanguageState] = useState<'en' | 'fr' | 'es' | 'ar'>('en');
  const [theme, setThemeState] = useState<'dark' | 'light' | 'system'>('dark');

  // Favorites & Recents
  const [pinnedFavorites, setPinnedFavorites] = useState<string[]>(['whatsapp', 'telegram', 'facebook', 'google', 'binance']);
  const [pinnedCountries, setPinnedCountries] = useState<string[]>(['US', 'GB', 'DE', 'CA', 'NG']);
  const [recentlyUsedServiceIds, setRecentlyUsedServiceIds] = useState<string[]>(['whatsapp', 'facebook', 'telegram', 'google']);
  const [recentlyUsedCountryIds, setRecentlyUsedCountryIds] = useState<string[]>(['us', 'gb', 'de', 'ca']);
  const [recentPairs, setRecentPairs] = useState<Array<{ countryId: string; serviceId: string }>>([
    { countryId: 'us', serviceId: 'whatsapp' },
    { countryId: 'gb', serviceId: 'facebook' },
    { countryId: 'de', serviceId: 'telegram' },
    { countryId: 'ca', serviceId: 'google' },
  ]);

  // Coupons
  const [coupons, setCoupons] = useState<CouponPromo[]>(INITIAL_COUPONS);
  const [activeCoupon, setActiveCoupon] = useState<CouponPromo | null>(null);

  // Teams & Enterprise
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(INITIAL_TEAM_MEMBERS);
  const [teamActivityLogs, setTeamActivityLogs] = useState<TeamActivityLog[]>(INITIAL_TEAM_LOGS);

  // White Label
  const [whiteLabelConfig, setWhiteLabelConfig] = useState<WhiteLabelConfig>(INITIAL_WHITELABEL_CONFIG);

  // FAQs
  const [faqs, setFaqs] = useState<FaqItem[]>(FAQS_DATA);

  // Refund Requests
  const [refundRequests] = useState<RefundRequest[]>([
    {
      id: 'req_ref_1',
      orderId: 'NN-2026-8120',
      amount: 1.32,
      reason: 'Platform requested re-verification before expiry',
      status: 'approved',
      createdAt: 'Yesterday, 04:15 PM',
    },
  ]);

  // Support Tickets
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_TICKETS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return INITIAL_SUPPORT_TICKETS;
  });

  // Notifications
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_NOTIFS_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Array<Omit<AppNotification, 'type'> & { type: string; linkView?: string }>;
        if (Array.isArray(parsed)) {
          return parsed.filter((n) => n.type !== 'api' && n.linkView !== 'api') as AppNotification[];
        }
      } catch {
        // ignore
      }
    }
    return INITIAL_NOTIFICATIONS;
  });

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  // User Profile (merged safely with defaults to preserve backward compatibility with existing localStorage)
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_USER,
          ...parsed,
          notificationSettings: {
            ...DEFAULT_USER.notificationSettings,
            ...(parsed?.notificationSettings || {}),
          },
          privacySettings: {
            ...DEFAULT_USER.privacySettings,
            ...(parsed?.privacySettings || {}),
          },
          recoveryCodes: Array.isArray(parsed?.recoveryCodes) && parsed.recoveryCodes.length > 0
            ? parsed.recoveryCodes
            : DEFAULT_USER.recoveryCodes,
          sessions: Array.isArray(parsed?.sessions) && parsed.sessions.length > 0
            ? parsed.sessions
            : DEFAULT_USER.sessions,
          loginHistory: Array.isArray(parsed?.loginHistory) && parsed.loginHistory.length > 0
            ? parsed.loginHistory
            : DEFAULT_USER.loginHistory,
        };
      } catch (e) {
        console.error('Failed to parse user from localStorage', e);
      }
    }
    return DEFAULT_USER;
  });

  // Orders
  const [orders, setOrders] = useState<VirtualNumberOrder[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_ORDERS_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as VirtualNumberOrder[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sanitized = parsed.map((ord) => {
            const legacyAiIds = ['openai', 'chatgpt', 'claude', 'gemini', 'deepseek'];
            if (legacyAiIds.includes(String(ord.service?.id || '').toLowerCase())) {
              return {
                ...ord,
                service: SERVICES_DATA[2],
                smsList: ord.smsList.map((s) => ({
                  ...s,
                  sender: 'Facebook',
                  text: `${s.otpCode || '849201'} is your Facebook confirmation code.`,
                })),
              };
            }
            return ord;
          });
          const existingIds = new Set(sanitized.map((o) => o.id));
          const missingSeeds = INITIAL_ORDERS.filter(
            (seed) =>
              (seed.status === 'expired' ||
                seed.status === 'cancelled' ||
                seed.id === 'ord_active_9055') &&
              !existingIds.has(seed.id)
          );
          return [...sanitized, ...missingSeeds];
        }
      } catch (e) {
        console.error('Failed to parse orders from localStorage', e);
      }
    }
    return INITIAL_ORDERS;
  });

  // Transactions
  const [transactions] = useState<WalletTransaction[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_TRANSACTIONS_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as WalletTransaction[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (e) {
        console.error('Failed to parse transactions from localStorage', e);
      }
    }
    return INITIAL_TRANSACTIONS;
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, isAuthenticated ? 'true' : 'false');
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_ORDERS_KEY, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_TRANSACTIONS_KEY, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_NOTIFS_KEY, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_TICKETS_KEY, JSON.stringify(supportTickets));
  }, [supportTickets]);

  // Direction sync for Arabic RTL
  useEffect(() => {
    if (language === 'ar') {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
  }, [language]);

  // Toast Helpers
  const addToast = (type: 'success' | 'info' | 'warning' | 'error', title: string, message: string) => {
    const id = 'toast_' + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const copyToClipboard = (text: string, label = 'Copied to clipboard') => {
    navigator.clipboard.writeText(text);
    addToast('success', label, text);
  };

  const buyNumber = (
    country: Country,
    service: Service,
    _preferredProvider?: '5sim' | 'sms_activate' | 'sms_man' | 'grizzly_sms',
    quantity = 1,
    paymentMethod = 'wallet'
  ) => {
    const safeQty = Math.max(1, Math.min(quantity, Math.max(1, country.stockCount)));
    let unitPrice = country.basePrice * service.priceMultiplier;
    if (activeCoupon) {
      unitPrice = unitPrice * (1 - activeCoupon.discountPercent / 100);
    }
    const calculatedTotal = Number((unitPrice * safeQty).toFixed(2));

    if (paymentMethod === 'wallet' && user.walletBalance < calculatedTotal) {
      addToast(
        'error',
        'Insufficient Balance',
        `Required: $${calculatedTotal.toFixed(2)}. Available: $${user.walletBalance.toFixed(2)}. Please fund your wallet or select a payment gateway.`
      );
      return { success: false, error: 'Insufficient balance' };
    }

    void numberNestApi.orders.createCheckout({
      countryId: country.id,
      countryCode: country.code,
      serviceId: service.id,
      quantity: safeQty,
      paymentMethod,
    });

    // Track recently used selections for convenience; do not mutate balances or mint simulated orders locally
    setRecentlyUsedServiceIds((prev) => [service.id, ...prev.filter((id) => id !== service.id)].slice(0, 6));
    setRecentlyUsedCountryIds((prev) => [country.id, ...prev.filter((id) => id !== country.id)].slice(0, 6));
    setRecentPairs((prev) => [
      { countryId: country.id, serviceId: service.id },
      ...prev.filter((p) => !(p.countryId === country.id && p.serviceId === service.id)),
    ].slice(0, 5));

    addToast('info', 'Payment Submitted', WAITING_PAYMENT_VERIFICATION_MESSAGE);

    return {
      success: true,
      pendingVerification: true,
      message: WAITING_PAYMENT_VERIFICATION_MESSAGE,
    };
  };

  const releaseNumber = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const releaseEvent: OrderTimelineEvent = {
      id: 'tl_rel_' + Date.now(),
      title: order.smsList.length > 0 ? 'Number Released & Archived' : 'Number Released · Refund Pending Verification',
      detail:
        order.smsList.length > 0
          ? `Released ${order.phoneNumber} after successful OTP delivery`
          : `Released ${order.phoneNumber}; refund verification pending via backend`,
      timestamp: 'Just now',
      type: 'released',
    };

    setUser((prev) => ({
      ...prev,
      activeOrdersCount: Math.max(0, prev.activeOrdersCount - 1),
    }));
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'released',
              timeline: [...(o.timeline || []), releaseEvent],
            }
          : o
      )
    );

    if (order.smsList.length > 0) {
      addToast('info', 'Number Released', `Number ${order.phoneNumber} has been released.`);
    } else {
      addToast('info', 'Backend Verification Pending', WAITING_PAYMENT_VERIFICATION_MESSAGE);
    }
  };

  const completeOrder = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const completeEvent: OrderTimelineEvent = {
      id: 'tl_done_' + Date.now(),
      title: 'Verification Marked Complete',
      detail: `Order ${order.orderId} finalized and moved to completed archive`,
      timestamp: 'Just now',
      type: 'sms',
    };

    setUser((prev) => ({
      ...prev,
      activeOrdersCount: Math.max(0, prev.activeOrdersCount - 1),
    }));
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'received',
              timeline: [...(o.timeline || []), completeEvent],
            }
          : o
      )
    );
    addToast('success', 'Order Completed', `${order.phoneNumber} finalized and archived in Order History.`);
  };

  const extendNumberRental = (orderId: string) => {
    const extendEvent: OrderTimelineEvent = {
      id: 'tl_ext_' + Date.now(),
      title: 'Rental Extended (+15 Minutes)',
      detail: 'Verification countdown extended by +15:00 at zero extra charge',
      timestamp: 'Just now',
      type: 'extended',
    };

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: o.status === 'expired' ? 'active' : o.status,
              expiresAt: Math.max(o.expiresAt, Date.now()) + 1000 * 60 * 15,
              extendedCount: (o.extendedCount || 0) + 1,
              timeline: [...(o.timeline || []), extendEvent],
            }
          : o
      )
    );
    addToast('success', 'Rental Extended', 'Added +15 minutes to your verification window.');
  };

  const deleteSmsMessage = (orderId: string, smsId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              smsList: o.smsList.filter((sms) => sms.id !== smsId),
            }
          : o
      )
    );
    addToast('info', 'SMS Deleted', 'Message removed from your inbox thread.');
  };

  const fundWallet = (
    amount: number,
    gatewayId: 'stripe' | 'paystack' | 'flutterwave' | 'crypto',
    currency = 'USD',
    ref?: string
  ) => {
    void numberNestApi.wallet.submitDeposit({
      amountUsd: amount,
      gateway: gatewayId,
      currency,
      reference: ref,
    });
    addToast('info', 'Payment Submitted', WAITING_PAYMENT_VERIFICATION_MESSAGE);
  };

  const requestWithdrawal = (amount: number, method: string, addressOrAccount: string) => {
    if (amount <= 0 || amount > user.walletBalance) {
      addToast('error', 'Invalid Withdrawal Amount', 'Amount must be greater than $0 and cannot exceed current wallet balance.');
      return false;
    }

    void numberNestApi.wallet.submitWithdrawal({
      amountUsd: amount,
      method,
      destination: addressOrAccount,
    });
    addToast('info', 'Withdrawal Submitted', WAITING_PAYMENT_VERIFICATION_MESSAGE);
    return true;
  };

  const submitRefundRequest = (orderId: string, reason: string) => {
    void numberNestApi.wallet.submitRefund({ orderId, reason });
    addToast('info', 'Refund Submitted', WAITING_PAYMENT_VERIFICATION_MESSAGE);
  };

  // Auth Functions (Laravel 12 Sanctum / Fortify ready)
  const recordCurrentSessionAndHistory = (
    email: string,
    trusted: boolean,
    methodLabel: string,
    status: 'success' | '2fa_prompt' = 'success'
  ) => {
    const newSessionId = 'sess_cur_' + Date.now();
    setUser((prev) => {
      const updatedSessions = [
        {
          id: newSessionId,
          deviceName: 'Current Web Workstation',
          browser: `${methodLabel} · Active Web Session`,
          ipAddress: '192.178.4.112',
          location: 'San Francisco, CA, USA',
          lastActive: 'Active Now',
          isCurrent: true,
          trusted,
          deviceType: 'desktop' as const,
          os: navigator.platform || 'Web Browser',
          signedInAt: 'Just now',
        },
        ...prev.sessions
          .filter((s) => !s.isCurrent)
          .map((s) => ({ ...s, isCurrent: false })),
      ];

      return {
        ...prev,
        email,
        sessions: updatedSessions,
        loginHistory: [
          {
            id: 'lh_' + Date.now(),
            timestamp: 'Just now',
            ipAddress: '192.178.4.112',
            location: 'San Francisco, CA, USA',
            device: methodLabel,
            status,
          },
          ...prev.loginHistory,
        ],
      };
    });
  };

  const login = (email: string, pass: string, remember = true) => {
    void authApi.login(email, pass, remember, user.twoFactorEnabled);

    if (user.twoFactorEnabled && pass.length > 0) {
      setPendingAuthEmail(email);
      setPendingRememberMe(remember);
      setUser((prev) => ({
        ...prev,
        loginHistory: [
          {
            id: 'lh_' + Date.now(),
            timestamp: 'Just now',
            ipAddress: '192.178.4.112',
            location: 'San Francisco, CA, USA',
            device: 'Email & Password Sign In',
            status: '2fa_prompt',
          },
          ...prev.loginHistory,
        ],
      }));
      setAuthModalMode('2fa');
      addToast('info', 'Two-Factor Verification Required', 'Enter 6-digit TOTP code (demo: 123456) or a backup recovery code.');
      return true;
    }

    setIsAuthenticated(true);
    setPendingAuthEmail(null);
    recordCurrentSessionAndHistory(email, remember, 'Email & Password');
    addToast('success', 'Welcome Back!', `Signed in as ${email}${remember ? ' · Device remembered' : ''}`);
    setIsAuthModalOpen(false);
    return true;
  };

  const socialLoginPlaceholder = (provider: 'google' | 'apple') => {
    const providerTitle = provider === 'google' ? 'Google OAuth 2.0' : 'Sign in with Apple';
    const demoEmail = provider === 'google' ? 'alex.wright@gmail.com' : 'alex.wright@privaterelay.appleid.com';
    setIsAuthenticated(true);
    setPendingAuthEmail(null);
    setUser((prev) => ({
      ...prev,
      emailVerified: true,
    }));
    recordCurrentSessionAndHistory(demoEmail, true, providerTitle);
    setNotifications((prev) => [
      {
        id: 'notif_sec_' + Date.now(),
        type: 'security',
        title: `Signed In via ${providerTitle}`,
        message: `Session authenticated using ${providerTitle} sandbox placeholder.`,
        timestamp: 'Just now',
        read: false,
        linkView: 'profile',
      },
      ...prev,
    ]);
    addToast('success', `${providerTitle} Connected`, `Authenticated as ${demoEmail} (UI Placeholder).`);
    setIsAuthModalOpen(false);
  };

  const register = (name: string, email: string, pass: string) => {
    void authApi.register(name, email, pass);
    const derivedUsername = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_') || 'member';
    setIsAuthenticated(true);
    setPendingAuthEmail(email);
    setUser((prev) => ({
      ...prev,
      name,
      email,
      username: derivedUsername,
      emailVerified: false,
      twoFactorEnabled: false,
      walletBalance: 10.00,
    }));
    recordCurrentSessionAndHistory(email, true, 'New Account Registration');
    setNotifications((prev) => [
      {
        id: 'notif_verify_' + Date.now(),
        type: 'security',
        title: 'Verify Your Email Address',
        message: `Verification code 8492 dispatched to ${email}. Confirm to unlock full limits.`,
        timestamp: 'Just now',
        read: false,
        linkView: 'profile',
      },
      ...prev,
    ]);
    addToast('success', 'Account Created! ($10 Bonus)', `Verification code 8492 sent to ${email}.`);
    setAuthModalMode('verify');
  };

  const logout = () => {
    void authApi.logout();
    setIsAuthenticated(false);
    setPendingAuthEmail(null);
    addToast('info', 'Logged Out', 'Your session token has been revoked.');
    setCurrentView('home');
  };

  const verify2FA = (code: string, trustDevice = true) => {
    const normalized = code.trim().toUpperCase();
    const isRecoveryCode = user.recoveryCodes.includes(normalized);
    const isSixDigitOtp = /^\d{6}$/.test(normalized);

    if (isSixDigitOtp || isRecoveryCode) {
      void authApi.verifyTwoFactor(normalized, trustDevice);
      const targetEmail = pendingAuthEmail || user.email;
      setIsAuthenticated(true);
      setPendingAuthEmail(null);
      if (isRecoveryCode) {
        setUser((prev) => ({
          ...prev,
          recoveryCodes: prev.recoveryCodes.filter((c) => c !== normalized),
        }));
      }
      recordCurrentSessionAndHistory(
        targetEmail,
        trustDevice || pendingRememberMe,
        isRecoveryCode ? '2FA Backup Recovery Code' : '2FA Authenticator'
      );
      addToast(
        'success',
        isRecoveryCode ? 'Recovery Code Accepted' : '2FA Verified',
        trustDevice ? 'Signed in and device marked as trusted.' : 'Two-Factor challenge accepted.'
      );
      setIsAuthModalOpen(false);
      return true;
    }

    setUser((prev) => ({
      ...prev,
      loginHistory: [
        {
          id: 'lh_fail_' + Date.now(),
          timestamp: 'Just now',
          ipAddress: '192.178.4.112',
          location: 'San Francisco, CA, USA',
          device: '2FA Challenge Attempt',
          status: 'failed',
        },
        ...prev.loginHistory,
      ],
    }));
    addToast('error', 'Invalid 2FA Code', 'Enter a 6-digit authenticator code (e.g. 123456) or backup recovery code.');
    return false;
  };

  const requestPasswordReset = (email: string) => {
    void authApi.forgotPassword(email);
    setPendingAuthEmail(email);
    addToast('success', 'Reset Code Sent', `Password reset token 492810 dispatched to ${email}.`);
    setAuthModalMode('reset');
  };

  const confirmPasswordReset = (newPass: string, resetToken?: string) => {
    void authApi.resetPassword(pendingAuthEmail || user.email, resetToken || '492810', newPass);
    setUser((prev) => ({
      ...prev,
      passwordLastChangedAt: 'Just now',
    }));
    setNotifications((prev) => [
      {
        id: 'notif_pwd_rst_' + Date.now(),
        type: 'security',
        title: 'Password Reset Completed',
        message: 'Your account password was successfully reset. Sign in with your new credentials.',
        timestamp: 'Just now',
        read: false,
        linkView: 'profile',
      },
      ...prev,
    ]);
    addToast('success', 'Password Updated', 'Your password has been changed. Please sign in.');
    setAuthModalMode('login');
  };

  const verifyEmailCode = (code: string) => {
    if (code.trim().length >= 4) {
      void authApi.verifyEmail(code.trim());
      setUser((prev) => ({ ...prev, emailVerified: true }));
      setPendingAuthEmail(null);
      setNotifications((prev) => [
        {
          id: 'notif_email_ok_' + Date.now(),
          type: 'security',
          title: 'Email Address Verified',
          message: `${user.email} is now verified and protected.`,
          timestamp: 'Just now',
          read: false,
          linkView: 'profile',
        },
        ...prev,
      ]);
      addToast('success', 'Email Verified', 'Your email address has been confirmed.');
      setIsAuthModalOpen(false);
      return true;
    }
    addToast('error', 'Invalid Code', 'Enter the 4-digit verification code (demo: 8492).');
    return false;
  };

  const resendVerificationEmail = () => {
    const targetEmail = pendingAuthEmail || user.email;
    void authApi.resendVerificationEmail(targetEmail);
    setNotifications((prev) => [
      {
        id: 'notif_resend_' + Date.now(),
        type: 'security',
        title: 'Verification Email Resent',
        message: `Fresh 4-digit code (8492) sent to ${targetEmail}.`,
        timestamp: 'Just now',
        read: false,
        linkView: 'profile',
      },
      ...prev,
    ]);
    addToast('info', 'Verification Email Resent', `Fresh verification code 8492 sent to ${targetEmail}.`);
  };

  const changePassword = (currentPass: string, newPass: string) => {
    void authApi.changePassword(currentPass, newPass);
    setUser((prev) => ({
      ...prev,
      passwordLastChangedAt: 'Just now',
    }));
    setNotifications((prev) => [
      {
        id: 'notif_pwd_chg_' + Date.now(),
        type: 'security',
        title: 'Account Password Changed',
        message: 'Your password was updated from Account Settings.',
        timestamp: 'Just now',
        read: false,
        linkView: 'profile',
      },
      ...prev,
    ]);
    addToast('success', 'Password Changed', 'Your security credentials have been updated.');
    return true;
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    void authApi.updateProfile(updates);
    setUser((prev) => {
      const emailChanged = updates.email !== undefined && updates.email !== prev.email;
      return {
        ...prev,
        ...updates,
        emailVerified: emailChanged ? false : updates.emailVerified ?? prev.emailVerified,
      };
    });
    addToast('success', 'Profile Updated', 'Your personal settings have been saved.');
  };

  const updatePrivacySettings = (updates: Partial<PrivacySettings>) => {
    setUser((prev) => {
      const merged = { ...prev.privacySettings, ...updates };
      void authApi.updatePrivacySettings(merged);
      return { ...prev, privacySettings: merged };
    });
    addToast('success', 'Privacy Settings Saved', 'Your data & privacy preferences have been updated.');
  };

  const terminateSession = (sessionId: string) => {
    setUser((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
    addToast('info', 'Session Revoked', 'Device logged out and Sanctum token invalidated.');
  };

  const toggleTrustedSession = (sessionId: string) => {
    setUser((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId ? { ...s, trusted: !s.trusted } : s
      ),
    }));
    addToast('info', 'Device Trust Updated', 'Trusted device list has been updated.');
  };

  const renameSession = (sessionId: string, deviceName: string) => {
    const clean = deviceName.trim();
    if (!clean) return;
    setUser((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId ? { ...s, deviceName: clean } : s
      ),
    }));
    addToast('success', 'Device Renamed', `Device label updated to "${clean}".`);
  };

  const revokeAllTrustedDevices = () => {
    setUser((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.isCurrent ? s : { ...s, trusted: false }
      ),
    }));
    addToast('warning', 'Trusted Devices Cleared', 'All other devices will require 2FA verification on next sign-in.');
  };

  const terminateAllOtherSessions = () => {
    setUser((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.isCurrent),
    }));
    addToast('success', 'Sessions Terminated', 'All other devices have been logged out.');
  };

  const exportUserData = () => {
    const maskPhone = user.privacySettings?.maskPhoneOnReceipts;
    const maskedOrders = maskPhone
      ? orders.map((o) => ({
          ...o,
          phoneNumber: o.phoneNumber.slice(0, 4) + '••••' + o.phoneNumber.slice(-4),
        }))
      : orders;
    const payload = {
      exportedAt: new Date().toISOString(),
      apiSchema: 'Laravel12_NumberNest_GDPR_Export_v1',
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified,
        phone: maskPhone ? 'REDACTED_BY_PRIVACY_SETTING' : user.phone,
        country: user.country,
        preferredLanguage: user.preferredLanguage,
        preferredCurrency: user.preferredCurrency,
        theme: user.theme,
        walletBalance: user.walletBalance,
        referralCode: user.referralCode,
        twoFactorEnabled: user.twoFactorEnabled,
        notificationSettings: user.notificationSettings,
        privacySettings: user.privacySettings,
        sessions: user.sessions,
        loginHistory: user.loginHistory,
      },
      orders: maskedOrders,
      transactions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `numbernest-data-${user.username}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('success', 'Export Complete', 'GDPR/CCPA compliant JSON data archive downloaded.');
  };

  const deleteAccount = () => {
    void authApi.deleteAccount();
    localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
    localStorage.removeItem(LOCAL_STORAGE_ORDERS_KEY);
    localStorage.removeItem(LOCAL_STORAGE_TRANSACTIONS_KEY);
    localStorage.removeItem(LOCAL_STORAGE_NOTIFS_KEY);
    localStorage.removeItem(LOCAL_STORAGE_TICKETS_KEY);
    localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, 'false');
    setUser(DEFAULT_USER);
    setIsAuthenticated(false);
    addToast('warning', 'Account Deleted', 'Your account data and active tokens have been removed.');
    setCurrentView('home');
  };

  // Notification methods
  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast('info', 'Notifications Marked', 'All notifications marked as read.');
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  // Enterprise team management
  const addTeamMember = (name: string, email: string, role: TeamMember['role'], spendLimit: number) => {
    const newMember: TeamMember = {
      id: 'tm_' + Date.now(),
      name,
      email,
      role,
      avatarUrl: '',
      joinedAt: 'Just now',
      monthlySpendLimit: spendLimit,
      spentThisMonth: 0,
      status: 'invited',
    };
    setTeamMembers((prev) => [...prev, newMember]);
    setTeamActivityLogs((prev) => [
      {
        id: 'tlog_' + Date.now(),
        memberId: user.id,
        memberName: user.name,
        action: 'Invited Team Member',
        details: `Invited ${name} (${email}) as ${role}`,
        timestamp: 'Just now',
        ipAddress: '192.178.4.112',
      },
      ...prev,
    ]);
    addToast('success', 'Team Member Invited', `Invitation sent to ${email} with role: ${role}`);
  };

  const removeTeamMember = (id: string) => {
    const member = teamMembers.find((m) => m.id === id);
    setTeamMembers((prev) => prev.filter((m) => m.id !== id));
    if (member) {
      setTeamActivityLogs((prev) => [
        {
          id: 'tlog_' + Date.now(),
          memberId: user.id,
          memberName: user.name,
          action: 'Removed Team Member',
          details: `Revoked access for ${member.name} (${member.email})`,
          timestamp: 'Just now',
          ipAddress: '192.178.4.112',
        },
        ...prev,
      ]);
    }
    addToast('info', 'Member Removed', 'Access and permissions revoked.');
  };

  const updateTeamMemberRole = (id: string, role: TeamMember['role']) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role } : m))
    );
    addToast('success', 'Role Updated', `Member permissions updated to ${role}.`);
  };

  const fundSharedTeamWallet = (amount: number) => {
    fundWallet(amount, 'stripe', 'USD', 'team_shared_deposit_' + Date.now());
    setTeamActivityLogs((prev) => [
      {
        id: 'tlog_' + Date.now(),
        memberId: user.id,
        memberName: user.name,
        action: 'Corporate Pool Top-Up Requested',
        details: `Requested $${amount.toFixed(2)} deposit — awaiting backend payment verification`,
        timestamp: 'Just now',
        ipAddress: '192.178.4.112',
      },
      ...prev,
    ]);
  };

  // Coupons & Promos
  const applyCoupon = (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    const found = coupons.find((c) => c.code === cleanCode && c.status === 'active');
    if (found) {
      setActiveCoupon(found);
      addToast('success', 'Coupon Applied!', `${found.discountPercent}% discount applied to your next numbers.`);
      return { valid: true, discountPercent: found.discountPercent, message: `${found.discountPercent}% OFF Applied` };
    }
    addToast('error', 'Invalid Coupon', 'Coupon code not found or expired.');
    return { valid: false, discountPercent: 0, message: 'Invalid or expired promo code' };
  };

  const createCoupon = (code: string, discount: number, maxUses: number, validUntil: string) => {
    const newCoupon: CouponPromo = {
      id: 'cpn_' + Date.now(),
      code: code.trim().toUpperCase(),
      discountPercent: discount,
      maxUses,
      usedCount: 0,
      validUntil,
      status: 'active',
      minSpend: 5.00,
    };
    setCoupons((prev) => [newCoupon, ...prev]);
    addToast('success', 'Coupon Created', `Promo code ${newCoupon.code} is now live.`);
  };

  // Support Tickets
  const createSupportTicket = (
    subject: string,
    category: SupportTicket['category'],
    message: string,
    priority: SupportTicket['priority']
  ) => {
    const ticketNum = 'TKT-' + Math.floor(1000 + Math.random() * 9000);
    const newTicket: SupportTicket = {
      id: 'tkt_' + Date.now(),
      ticketNumber: ticketNum,
      subject,
      category,
      status: 'open',
      priority,
      createdAt: 'Just now',
      updatedAt: 'Just now',
      messages: [
        {
          id: 'msg_' + Date.now(),
          sender: 'user',
          senderName: user.name,
          text: message,
          timestamp: 'Just now',
        },
      ],
    };
    setSupportTickets((prev) => [newTicket, ...prev]);
    addToast('success', 'Support Ticket Created', `Ticket ${ticketNum} assigned to telecommunication support.`);
  };

  const sendTicketMessage = (ticketId: string, message: string) => {
    setSupportTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        const userMsg = {
          id: 'msg_' + Date.now(),
          sender: 'user' as const,
          senderName: user.name,
          text: message,
          timestamp: 'Just now',
        };
        return {
          ...t,
          status: 'in_progress',
          updatedAt: 'Just now',
          messages: [...t.messages, userMsg],
        };
      })
    );

    setTimeout(() => {
      setSupportTickets((prev) =>
        prev.map((t) => {
          if (t.id !== ticketId) return t;
          const agentMsg = {
            id: 'msg_rep_' + Date.now(),
            sender: 'agent' as const,
            senderName: 'Carrier Desk Marcus',
            text: `Thank you for the update. Our telecommunication engineer is verifying route status for ticket ${t.ticketNumber}.`,
            timestamp: 'Just now',
          };
          return {
            ...t,
            updatedAt: 'Just now',
            messages: [...t.messages, agentMsg],
          };
        })
      );
    }, 2500);
  };

  // White label
  const updateWhiteLabelConfig = (updates: Partial<WhiteLabelConfig>) => {
    setWhiteLabelConfig((prev) => ({ ...prev, ...updates }));
    addToast('success', 'White-Label Config Saved', 'Tenant branding and domain settings updated.');
  };

  // Language & Theme
  const setLanguage = (lang: 'en' | 'fr' | 'es' | 'ar') => {
    setLanguageState(lang);
    setUser((prev) => ({ ...prev, preferredLanguage: lang }));
    addToast('info', 'Language Switched', `Locale changed to ${lang.toUpperCase()}`);
  };

  const setTheme = (t: 'dark' | 'light' | 'system') => {
    setThemeState(t);
    setUser((prev) => ({ ...prev, theme: t }));
    document.documentElement.classList.add('dark');
    addToast('info', 'Display Profile Updated', `${t.toUpperCase()} workspace contrast applied.`);
  };

  // Favorites
  const togglePinFavorite = (serviceId: string) => {
    setPinnedFavorites((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  };

  const togglePinCountry = (countryCode: string) => {
    setPinnedCountries((prev) =>
      prev.includes(countryCode) ? prev.filter((c) => c !== countryCode) : [...prev, countryCode]
    );
  };

  // Admin Countries/Services

  const updateCountryConfig = (countryId: string, updates: Partial<Country>) => {
    setCountries((prev) =>
      prev.map((c) => (c.id === countryId ? { ...c, ...updates } : c))
    );
    addToast('success', 'Country Pricing Updated', 'Changes synced across catalog directory.');
  };

  const addCountry = (country: Omit<Country, 'id'>) => {
    const id = country.code.toLowerCase() + '_' + Date.now().toString(36);
    setCountries((prev) => [{ ...country, id, available: country.available ?? true }, ...prev]);
    addToast('success', 'Country Added', `${country.flag} ${country.name} added to global catalog.`);
  };

  const deleteCountry = (countryId: string) => {
    const found = countries.find((c) => c.id === countryId);
    setCountries((prev) => prev.filter((c) => c.id !== countryId));
    addToast('info', 'Country Deleted', `${found?.name || countryId} removed from catalog.`);
  };

  const updateServiceConfig = (serviceId: string, updates: Partial<Service>) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, ...updates } : s))
    );
    addToast('success', 'Service Config Updated', 'Multiplier and success metrics updated.');
  };

  const addService = (service: Omit<Service, 'id'>) => {
    const id = service.name.toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + Date.now().toString(36);
    setServices((prev) => [{ ...service, id, available: service.available ?? true }, ...prev]);
    addToast('success', 'Service Added', `${service.name} added to verification services.`);
  };

  const deleteService = (serviceId: string) => {
    const found = services.find((s) => s.id === serviceId);
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
    addToast('info', 'Service Deleted', `${found?.name || serviceId} removed from services.`);
  };

  const addFaq = (q: string, a: string) => {
    setFaqs((prev) => [{ q, a }, ...prev]);
    addToast('success', 'FAQ Published', 'Article added to live Knowledge Base.');
  };

  const updateFaq = (index: number, q: string, a: string) => {
    setFaqs((prev) => prev.map((item, idx) => (idx === index ? { q, a } : item)));
    addToast('success', 'FAQ Updated', 'Knowledge Base article saved.');
  };

  const removeFaq = (index: number) => {
    setFaqs((prev) => prev.filter((_, idx) => idx !== index));
    addToast('info', 'FAQ Removed', 'Entry removed from Knowledge Base.');
  };

  const toggleTwoFactor = () => {
    const nextState = !user.twoFactorEnabled;
    if (nextState) {
      void authApi.enableTwoFactor('123456');
    } else {
      void authApi.disableTwoFactor();
    }
    setUser((prev) => ({ ...prev, twoFactorEnabled: nextState }));
    setNotifications((prev) => [
      {
        id: 'notif_2fa_' + Date.now(),
        type: 'security',
        title: nextState ? 'Two-Factor Authentication Enabled' : 'Two-Factor Authentication Disabled',
        message: nextState
          ? 'Authenticator TOTP protection is now active on your account.'
          : '2FA protection was turned off in Security Settings.',
        timestamp: 'Just now',
        read: false,
        linkView: 'profile',
      },
      ...prev,
    ]);
    addToast(
      'info',
      'Security Setting Updated',
      nextState ? 'Two-Factor Authentication enabled via Authenticator' : 'Two-Factor Authentication disabled'
    );
  };

  const enableTwoFactorWithSetup = (code: string) => {
    if (!/^\d{6}$/.test(code.trim())) {
      addToast('error', 'Invalid TOTP Code', 'Please enter the 6-digit code from your authenticator app (demo: 123456).');
      return false;
    }
    void authApi.enableTwoFactor(code.trim());
    setUser((prev) => ({
      ...prev,
      twoFactorEnabled: true,
    }));
    setNotifications((prev) => [
      {
        id: 'notif_2fa_en_' + Date.now(),
        type: 'security',
        title: '2FA Authenticator Activated',
        message: 'Two-Factor Authentication and backup recovery codes are now active.',
        timestamp: 'Just now',
        read: false,
        linkView: 'profile',
      },
      ...prev,
    ]);
    addToast('success', '2FA Enabled Successfully', 'Save your backup recovery codes in a secure password manager.');
    return true;
  };

  const regenerateRecoveryCodes = () => {
    const newCodes = Array.from({ length: 6 }, () => {
      const p1 = Math.floor(10 + Math.random() * 89);
      const p2 = Math.floor(1000 + Math.random() * 8999);
      return `NN${p1}-${p2}`;
    });
    setUser((prev) => ({ ...prev, recoveryCodes: newCodes }));
    addToast('success', 'Recovery Codes Regenerated', 'Previous backup codes have been invalidated.');
  };

  const activeNumberCount = orders.filter((o) => o.status === 'active' || o.status === 'received').length;

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        user,
        countries,
        services,
        orders,
        transactions,
        providers,
        toasts,
        isBuyModalOpen,
        setIsBuyModalOpen,
        buyModalInitialStep,
        setBuyModalInitialStep,
        openBuyModal,
        isWalletModalOpen,
        setIsWalletModalOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        isNotificationOpen,
        setIsNotificationOpen,
        selectedCountry,
        setSelectedCountry,
        selectedService,
        setSelectedService,
        selectedQuantity,
        setSelectedQuantity,
        selectedProviderKey,
        setSelectedProviderKey,
        buyNumber,
        releaseNumber,
        completeOrder,
        extendNumberRental,
        deleteSmsMessage,
        fundWallet,
        requestWithdrawal,
        refundRequests,
        submitRefundRequest,
        isAuthenticated,
        pendingAuthEmail,
        login,
        socialLoginPlaceholder,
        register,
        logout,
        verify2FA,
        requestPasswordReset,
        confirmPasswordReset,
        verifyEmailCode,
        resendVerificationEmail,
        changePassword,
        updateUserProfile,
        updatePrivacySettings,
        terminateSession,
        toggleTrustedSession,
        renameSession,
        revokeAllTrustedDevices,
        terminateAllOtherSessions,
        exportUserData,
        deleteAccount,
        toggleTwoFactor,
        enableTwoFactorWithSetup,
        regenerateRecoveryCodes,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        unreadNotificationCount,
        teamMembers,
        addTeamMember,
        removeTeamMember,
        updateTeamMemberRole,
        teamActivityLogs,
        fundSharedTeamWallet,
        coupons,
        activeCoupon,
        applyCoupon,
        createCoupon,
        supportTickets,
        createSupportTicket,
        sendTicketMessage,
        whiteLabelConfig,
        updateWhiteLabelConfig,
        language,
        setLanguage,
        theme,
        setTheme,
        pinnedFavorites,
        togglePinFavorite,
        pinnedCountries,
        togglePinCountry,
        recentlyUsedServiceIds,
        recentlyUsedCountryIds,
        recentPairs,
        updateCountryConfig,
        addCountry,
        deleteCountry,
        updateServiceConfig,
        addService,
        deleteService,
        faqs,
        addFaq,
        updateFaq,
        removeFaq,
        activeNumberCount,
        copyToClipboard,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
