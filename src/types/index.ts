export interface Country {
  id: string;
  code: string;
  name: string;
  dialCode: string;
  flag: string;
  continent: 'Europe' | 'Americas' | 'Asia' | 'Africa' | 'Oceania';
  stockCount: number;
  basePrice: number;
  successRate: number;
  popular?: boolean;
  available?: boolean;
}

export interface Service {
  id: string;
  name: string;
  category: 'Messaging' | 'Social' | 'Tech & Cloud' | 'Crypto & Finance' | 'Shopping' | 'Entertainment' | 'Other';
  iconKey: string;
  priceMultiplier: number;
  description: string;
  popular?: boolean;
  successRate: number;
  available?: boolean;
}

export interface SMSMessage {
  id: string;
  sender: string;
  text: string;
  otpCode: string | null;
  receivedAt: string;
  timestampMs?: number;
}

export interface OrderTimelineEvent {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  type: 'allocated' | 'carrier' | 'extended' | 'sms' | 'released' | 'expired';
}

export interface VirtualNumberOrder {
  id: string;
  orderId: string;
  country: Country;
  service: Service;
  phoneNumber: string;
  price: number;
  status: 'active' | 'received' | 'expired' | 'released' | 'cancelled';
  quantity?: number;
  createdAt: number; // timestamp
  expiresAt: number; // timestamp
  smsList: SMSMessage[];
  lastCheckedAt?: number;
  providerId: '5sim' | 'sms_activate' | 'sms_man' | 'grizzly_sms';
  externalId?: string;
  failoverAttempted?: boolean;
  originalProviderId?: string;
  extendedCount?: number;
  timeline?: OrderTimelineEvent[];
}

export interface WalletTransaction {
  id: string;
  type: 'deposit' | 'purchase' | 'refund' | 'referral_bonus' | 'withdrawal';
  amount: number;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  timestamp: string;
  paymentMethod?: string;
  gateway?: 'stripe' | 'paystack' | 'flutterwave' | 'crypto';
  referenceId: string;
}

export interface AuthSession {
  id: string;
  deviceName: string;
  browser: string;
  ipAddress: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
  trusted: boolean;
  deviceType?: 'desktop' | 'mobile' | 'server';
  os?: string;
  signedInAt?: string;
}

export interface LoginHistoryItem {
  id: string;
  timestamp: string;
  ipAddress: string;
  location: string;
  device: string;
  status: 'success' | 'failed' | '2fa_prompt';
}

export interface NotificationSettings {
  smsAlerts: boolean;
  emailAlerts: boolean;
  marketingPromo: boolean;
  securityLogin: boolean;
}

export interface PrivacySettings {
  profileVisibility: 'private' | 'team' | 'public';
  showOnReferralLeaderboard: boolean;
  maskOtpInNotifications: boolean;
  maskPhoneOnReceipts: boolean;
  require2FAForWithdrawals: boolean;
  analyticsOptOut: boolean;
  marketingPersonalization: boolean;
  autoDeleteSmsDays: 7 | 30 | 90 | 'never';
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  country: string;
  avatarUrl: string;
  walletBalance: number;
  role: 'user' | 'admin';
  twoFactorEnabled: boolean;
  twoFactorSecret: string;
  recoveryCodes: string[];
  passwordLastChangedAt: string;
  preferredLanguage: 'en' | 'fr' | 'es' | 'ar';
  preferredCurrency: 'USD' | 'EUR' | 'GBP' | 'NGN' | 'USDT';
  theme: 'dark' | 'light' | 'system';
  referralCode: string;
  referralEarnings: number;
  activeOrdersCount: number;
  sessions: AuthSession[];
  loginHistory: LoginHistoryItem[];
  notificationSettings: NotificationSettings;
  privacySettings: PrivacySettings;
}

export interface AppNotification {
  id: string;
  type: 'sms' | 'deposit' | 'order' | 'refund' | 'promotion' | 'system' | 'security';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  linkView?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'developer' | 'finance' | 'auditor';
  avatarUrl: string;
  joinedAt: string;
  monthlySpendLimit: number;
  spentThisMonth: number;
  status: 'active' | 'invited' | 'suspended';
}

export interface TeamActivityLog {
  id: string;
  memberId: string;
  memberName: string;
  action: string;
  details: string;
  timestamp: string;
  ipAddress: string;
}

export interface CouponPromo {
  id: string;
  code: string;
  discountPercent: number;
  maxUses: number;
  usedCount: number;
  validUntil: string;
  status: 'active' | 'expired' | 'disabled';
  minSpend: number;
}

export interface SupportTicketMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  category: 'billing' | 'sms_delivery' | 'number_replacement' | 'other';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  updatedAt: string;
  messages: SupportTicketMessage[];
}

export interface WhiteLabelConfig {
  customDomain: string;
  brandName: string;
  logoUrl: string;
  accentColor: string;
  priceMarkupPercent: number;
  supportEmail: string;
  status: 'active' | 'pending_dns';
  monthlyActiveUsers: number;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  author: string;
}

export interface RefundRequest {
  id: string;
  orderId: string;
  amount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface FaqItem {
  q: string;
  a: string;
}
