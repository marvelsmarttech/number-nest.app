export type AdminAuthRoute =
  | '/admin/login'
  | '/admin/forgot-password'
  | '/admin/reset-password'
  | '/admin/dashboard';

export type AdminSectionKey =
  | 'overview'
  | 'users'
  | 'numbers'
  | 'countries'
  | 'services'
  | 'providers'
  | 'payments'
  | 'referrals'
  | 'coupons'
  | 'support'
  | 'cms'
  | 'reports'
  | 'logs';

export interface AdminUserAccount {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'NOC Lead' | 'Finance Ops' | 'Support Manager';
  avatarInitials: string;
  lastLoginAt: string;
  lastLoginIp: string;
  twoFactorEnabled: boolean;
}

export interface AdminSession {
  token: string;
  expiresAt: number;
  rememberMe: boolean;
  admin: AdminUserAccount;
}

export interface AdminManagedUserTransaction {
  id: string;
  type: 'deposit' | 'purchase' | 'refund' | 'withdrawal' | 'referral';
  amount: number;
  gateway: string;
  status: 'completed' | 'pending' | 'failed';
  reference: string;
  timestamp: string;
}

export interface AdminManagedUserDevice {
  id: string;
  deviceName: string;
  os: string;
  browser: string;
  ipAddress: string;
  trusted: boolean;
  lastActive: string;
}

export interface AdminManagedUserLogin {
  id: string;
  timestamp: string;
  ipAddress: string;
  location: string;
  device: string;
  status: 'success' | 'failed' | '2fa_verified';
}

export interface AdminManagedUser {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  country: string;
  walletBalance: number;
  totalSpent: number;
  totalOrders: number;
  kycStatus: 'Verified' | 'Pending' | 'Rejected' | 'Unverified';
  status: 'active' | 'suspended' | 'banned';
  joinedAt: string;
  lastActive: string;
  lastIp: string;
  referralCode: string;
  referredBy: string | null;
  referralCount: number;
  referralEarnings: number;
  transactions: AdminManagedUserTransaction[];
  loginHistory: AdminManagedUserLogin[];
  devices: AdminManagedUserDevice[];
}

export interface AdminVirtualNumber {
  id: string;
  phoneNumber: string;
  countryCode: string;
  countryName: string;
  countryFlag: string;
  serviceId: string;
  serviceName: string;
  provider: 'SMS-Activate' | '5SIM' | 'SMS-Man' | 'Tiger SMS';
  status: 'active' | 'available' | 'expired';
  price: number;
  stockCount: number;
  assignedUserEmail: string | null;
  expiresAt: string;
  createdAt: string;
}

export interface AdminSmsProvider {
  id: string;
  key: 'sms_activate' | '5sim' | 'sms_man' | 'tiger_sms';
  name: 'SMS-Activate' | '5SIM' | 'SMS-Man' | 'Tiger SMS';
  apiEndpoint: string;
  healthStatus: 'healthy' | 'degraded' | 'offline';
  apiStatus: 'connected' | 'rate_limited' | 'disconnected';
  priority: number;
  failoverEnabled: boolean;
  loadBalanceWeight: number;
  latencyMs: number;
  balanceUsd: number;
  successRate24h: number;
  orders24h: number;
  availablePool: number;
  lastCheckedAt: string;
}

export interface AdminPaymentItem {
  id: string;
  reference: string;
  userEmail: string;
  userName: string;
  category: 'deposit' | 'withdrawal' | 'pending_payment' | 'manual_approval' | 'refund_request' | 'chargeback';
  gateway: 'Paystack' | 'Flutterwave' | 'Stripe' | 'Cryptocurrency';
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'approved' | 'rejected' | 'disputed';
  timestamp: string;
  note: string;
}

export interface AdminReferralSettings {
  commissionPercent: number;
  minWithdrawalUsd: number;
  signupBonusUsd: number;
  attributionWindowDays: number;
  payoutFrequency: 'instant' | 'weekly' | 'monthly';
}

export interface AdminBonusCampaign {
  id: string;
  name: string;
  bonusPercent: number;
  minReferrals: number;
  rewardUsd: number;
  endsAt: string;
  active: boolean;
}

export interface AdminReferralLeaderItem {
  rank: number;
  username: string;
  email: string;
  country: string;
  referralsCount: number;
  conversionRate: number;
  volumeGeneratedUsd: number;
  commissionEarnedUsd: number;
}

export interface AdminCouponItem {
  id: string;
  code: string;
  campaignName: string;
  discountPercent: number;
  maxUses: number;
  usedCount: number;
  minSpendUsd: number;
  expiresAt: string;
  status: 'active' | 'scheduled' | 'expired' | 'disabled';
}

export interface AdminSupportNote {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface AdminSupportMessage {
  id: string;
  sender: 'user' | 'admin';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface AdminSupportTicket {
  id: string;
  ticketNumber: string;
  userEmail: string;
  userName: string;
  subject: string;
  category: 'billing' | 'sms_delivery' | 'number_replacement' | 'abuse_report' | 'account_kyc';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed';
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  messages: AdminSupportMessage[];
  internalNotes: AdminSupportNote[];
}

export interface AdminTestimonial {
  id: string;
  author: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  featured: boolean;
}

export interface AdminCmsBlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  author: string;
  status: 'published' | 'draft';
  publishedAt: string;
  excerpt: string;
}

export interface AdminCmsConfig {
  homepageHeadline: string;
  homepageSubheadline: string;
  announcementBanner: string;
  announcementActive: boolean;
  contactEmail: string;
  supportPhone: string;
  officeAddress: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  ogImageUrl: string;
  testimonials: AdminTestimonial[];
  blogPosts: AdminCmsBlogPost[];
}

export interface AdminSystemLog {
  id: string;
  type: 'activity' | 'login' | 'security' | 'audit' | 'api';
  actor: string;
  action: string;
  target: string;
  ipAddress: string;
  status: 'success' | 'warning' | 'error';
  httpCode?: number;
  latencyMs?: number;
  details: string;
  timestamp: string;
}
