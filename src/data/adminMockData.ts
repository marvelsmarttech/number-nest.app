import {
  AdminManagedUser,
  AdminVirtualNumber,
  AdminSmsProvider,
  AdminPaymentItem,
  AdminReferralSettings,
  AdminBonusCampaign,
  AdminReferralLeaderItem,
  AdminCouponItem,
  AdminSupportTicket,
  AdminCmsConfig,
  AdminSystemLog,
} from '../types/admin';

/**
 * Concise sample fixtures for the Admin Portal until connected to Laravel 12 (/api/v1/admin/*).
 */

export const ADMIN_INITIAL_USERS: AdminManagedUser[] = [
  {
    id: 'usr_1',
    name: 'Alexander Wright',
    username: 'alex_wright',
    email: 'alex.wright@buildscale.io',
    phone: '+1 (415) 555-0199',
    country: 'United States',
    walletBalance: 48.5,
    totalSpent: 412.8,
    totalOrders: 142,
    kycStatus: 'Verified',
    status: 'active',
    joinedAt: 'Jan 12, 2026',
    lastActive: '2 mins ago',
    lastIp: '192.178.4.112',
    referralCode: 'NEST-VIP-994',
    referredBy: null,
    referralCount: 19,
    referralEarnings: 124.5,
    transactions: [
      { id: 'utx_1', type: 'deposit', amount: 50.0, gateway: 'Stripe', status: 'completed', reference: 'ch_98412891', timestamp: 'Today, 04:12 AM' },
      { id: 'utx_2', type: 'purchase', amount: -1.06, gateway: 'Wallet', status: 'completed', reference: 'NN-2026-9041', timestamp: 'Today, 05:35 AM' },
    ],
    loginHistory: [
      { id: 'ulh_1', timestamp: 'Today, 08:30 AM', ipAddress: '192.178.4.112', location: 'San Francisco, US', device: 'Chrome 128 / macOS', status: '2fa_verified' },
    ],
    devices: [
      { id: 'udev_1', deviceName: 'MacBook Pro 16"', os: 'macOS 14.6', browser: 'Chrome 128.0', ipAddress: '192.178.4.112', trusted: true, lastActive: 'Active Now' },
    ],
  },
  {
    id: 'usr_2',
    name: 'Elena Rostova',
    username: 'erostova_qa',
    email: 'elena.rostova@fintech-ventures.de',
    phone: '+49 151 2948 1102',
    country: 'Germany',
    walletBalance: 310.2,
    totalSpent: 1840.5,
    totalOrders: 515,
    kycStatus: 'Verified',
    status: 'active',
    joinedAt: 'Dec 04, 2025',
    lastActive: '14 mins ago',
    lastIp: '84.112.4.92',
    referralCode: 'ELENA-DE-88',
    referredBy: 'NEST-VIP-994',
    referralCount: 34,
    referralEarnings: 298.4,
    transactions: [
      { id: 'utx_4', type: 'deposit', amount: 250.0, gateway: 'Stripe', status: 'completed', reference: 'ch_eu_449102', timestamp: 'Yesterday, 03:18 PM' },
    ],
    loginHistory: [
      { id: 'ulh_3', timestamp: 'Today, 07:10 AM', ipAddress: '84.112.4.92', location: 'Berlin, DE', device: 'Firefox 130 / Linux', status: '2fa_verified' },
    ],
    devices: [
      { id: 'udev_3', deviceName: 'ThinkPad X1 Carbon', os: 'Ubuntu 24.04', browser: 'Firefox 130', ipAddress: '84.112.4.92', trusted: true, lastActive: '14 mins ago' },
    ],
  },
  {
    id: 'usr_3',
    name: 'Tunde Adebayo',
    username: 'tunde_lagos',
    email: 'tunde@lagosgrowth.co',
    phone: '+234 803 992 4100',
    country: 'Nigeria',
    walletBalance: 14.8,
    totalSpent: 192.4,
    totalOrders: 68,
    kycStatus: 'Pending',
    status: 'active',
    joinedAt: 'Feb 19, 2026',
    lastActive: '38 mins ago',
    lastIp: '102.89.22.4',
    referralCode: 'TUNDE-NG-15',
    referredBy: null,
    referralCount: 11,
    referralEarnings: 42.15,
    transactions: [
      { id: 'utx_6', type: 'deposit', amount: 25.0, gateway: 'Paystack', status: 'completed', reference: 'pstk_992147', timestamp: 'Yesterday, 08:30 PM' },
      { id: 'utx_7', type: 'deposit', amount: 250.0, gateway: 'Flutterwave', status: 'pending', reference: 'WIRE-994021-EU', timestamp: '14 mins ago' },
    ],
    loginHistory: [
      { id: 'ulh_4', timestamp: 'Today, 06:55 AM', ipAddress: '102.89.22.4', location: 'Lagos, NG', device: 'Chrome / Windows 11', status: 'success' },
    ],
    devices: [
      { id: 'udev_4', deviceName: 'Dell XPS 15', os: 'Windows 11', browser: 'Chrome 129', ipAddress: '102.89.22.4', trusted: true, lastActive: '38 mins ago' },
    ],
  },
  {
    id: 'usr_4',
    name: 'Chloe Martin',
    username: 'chloe_agency',
    email: 'chloe.m@agency-paris.fr',
    phone: '+33 6 42 88 10 92',
    country: 'France',
    walletBalance: 0.0,
    totalSpent: 54.0,
    totalOrders: 14,
    kycStatus: 'Rejected',
    status: 'suspended',
    joinedAt: 'Mar 01, 2026',
    lastActive: '3 hours ago',
    lastIp: '195.154.12.8',
    referralCode: 'CHLOE-FR-04',
    referredBy: 'ELENA-DE-88',
    referralCount: 1,
    referralEarnings: 2.1,
    transactions: [
      { id: 'utx_10', type: 'deposit', amount: 50.0, gateway: 'Stripe', status: 'failed', reference: 'dp_1P9xK2L98', timestamp: '3 hours ago' },
    ],
    loginHistory: [
      { id: 'ulh_6', timestamp: '3 hours ago', ipAddress: '195.154.12.8', location: 'Paris, FR', device: 'Safari / macOS', status: 'failed' },
    ],
    devices: [
      { id: 'udev_6', deviceName: 'MacBook Air M2', os: 'macOS 14.2', browser: 'Safari 17', ipAddress: '195.154.12.8', trusted: false, lastActive: '3 hours ago' },
    ],
  },
];

export const ADMIN_INITIAL_NUMBERS: AdminVirtualNumber[] = [
  { id: 'anum_1', phoneNumber: '+1 (415) 892-4109', countryCode: 'US', countryName: 'United States', countryFlag: '🇺🇸', serviceId: 'whatsapp', serviceName: 'WhatsApp', provider: '5SIM', status: 'active', price: 1.06, stockCount: 4820, assignedUserEmail: 'alex.wright@buildscale.io', expiresAt: '17m remaining', createdAt: '3 mins ago' },
  { id: 'anum_2', phoneNumber: '+44 7700 900814', countryCode: 'GB', countryName: 'United Kingdom', countryFlag: '🇬🇧', serviceId: 'telegram', serviceName: 'Telegram', provider: 'SMS-Activate', status: 'active', price: 1.14, stockCount: 3120, assignedUserEmail: 'alex.wright@buildscale.io', expiresAt: '14m remaining', createdAt: '6 mins ago' },
  { id: 'anum_3', phoneNumber: '+1 (646) 712-9904', countryCode: 'US', countryName: 'United States', countryFlag: '🇺🇸', serviceId: 'google', serviceName: 'Google / Gmail', provider: '5SIM', status: 'available', price: 0.98, stockCount: 6200, assignedUserEmail: null, expiresAt: 'Ready in Pool', createdAt: '1 hour ago' },
  { id: 'anum_4', phoneNumber: '+49 1522 841920', countryCode: 'DE', countryName: 'Germany', countryFlag: '🇩🇪', serviceId: 'facebook', serviceName: 'Facebook', provider: 'Tiger SMS', status: 'available', price: 1.48, stockCount: 2450, assignedUserEmail: null, expiresAt: 'Ready in Pool', createdAt: '2 hours ago' },
  { id: 'anum_5', phoneNumber: '+1 (604) 892-1102', countryCode: 'CA', countryName: 'Canada', countryFlag: '🇨🇦', serviceId: 'google', serviceName: 'Google / Gmail', provider: 'SMS-Man', status: 'expired', price: 1.04, stockCount: 0, assignedUserEmail: 'tunde@lagosgrowth.co', expiresAt: 'Expired 4h ago', createdAt: '5 hours ago' },
];

export const ADMIN_INITIAL_PROVIDERS: AdminSmsProvider[] = [
  {
    id: 'aprov_5sim',
    key: '5sim',
    name: '5SIM',
    apiEndpoint: 'https://5sim.net/v1/user',
    healthStatus: 'healthy',
    apiStatus: 'connected',
    priority: 1,
    failoverEnabled: true,
    loadBalanceWeight: 40,
    latencyMs: 118,
    balanceUsd: 1420.5,
    successRate24h: 99.85,
    orders24h: 18420,
    availablePool: 142000,
    lastCheckedAt: '12s ago',
  },
  {
    id: 'aprov_sms_activate',
    key: 'sms_activate',
    name: 'SMS-Activate',
    apiEndpoint: 'https://api.sms-activate.org/stubs/handler_api.php',
    healthStatus: 'healthy',
    apiStatus: 'connected',
    priority: 2,
    failoverEnabled: true,
    loadBalanceWeight: 30,
    latencyMs: 152,
    balanceUsd: 985.2,
    successRate24h: 99.72,
    orders24h: 14910,
    availablePool: 198000,
    lastCheckedAt: '12s ago',
  },
  {
    id: 'aprov_tiger_sms',
    key: 'tiger_sms',
    name: 'Tiger SMS',
    apiEndpoint: 'https://api.tiger-sms.com/stubs/handler_api.php',
    healthStatus: 'healthy',
    apiStatus: 'connected',
    priority: 3,
    failoverEnabled: true,
    loadBalanceWeight: 20,
    latencyMs: 174,
    balanceUsd: 640.8,
    successRate24h: 99.54,
    orders24h: 9120,
    availablePool: 112000,
    lastCheckedAt: '12s ago',
  },
  {
    id: 'aprov_sms_man',
    key: 'sms_man',
    name: 'SMS-Man',
    apiEndpoint: 'https://api.sms-man.com/control',
    healthStatus: 'degraded',
    apiStatus: 'rate_limited',
    priority: 4,
    failoverEnabled: false,
    loadBalanceWeight: 10,
    latencyMs: 285,
    balanceUsd: 318.4,
    successRate24h: 98.41,
    orders24h: 3410,
    availablePool: 86000,
    lastCheckedAt: '12s ago',
  },
];

export const ADMIN_INITIAL_PAYMENTS: AdminPaymentItem[] = [
  { id: 'apay_1', reference: 'WIRE-994021-EU', userEmail: 'tunde@lagosgrowth.co', userName: 'Tunde Adebayo', category: 'manual_approval', gateway: 'Flutterwave', amount: 250.0, currency: 'USD', status: 'pending', timestamp: '14 mins ago', note: 'Bank wire slip uploaded (#NGN-402500)' },
  { id: 'apay_2', reference: 'WD-882104', userEmail: 'elena.rostova@fintech-ventures.de', userName: 'Elena Rostova', category: 'withdrawal', gateway: 'Cryptocurrency', amount: 140.0, currency: 'USDT TRC20', status: 'pending', timestamp: '42 mins ago', note: 'Affiliate payout to TX9a...882k' },
  { id: 'apay_3', reference: 'dp_1P9xK2L98', userEmail: 'chloe.m@agency-paris.fr', userName: 'Chloe Martin', category: 'chargeback', gateway: 'Stripe', amount: 50.0, currency: 'EUR', status: 'disputed', timestamp: '3 hours ago', note: 'Issuer dispute code 10.4 — evidence submitted' },
  { id: 'apay_4', reference: 'REF-NN-7914', userEmail: 'alex.wright@buildscale.io', userName: 'Alexander Wright', category: 'refund_request', gateway: 'Paystack', amount: 8.5, currency: 'USD', status: 'pending', timestamp: '1 hour ago', note: 'Operator route delayed during carrier maintenance' },
  { id: 'apay_5', reference: 'ch_stripe_98412891', userEmail: 'alex.wright@buildscale.io', userName: 'Alexander Wright', category: 'deposit', gateway: 'Stripe', amount: 50.0, currency: 'USD', status: 'completed', timestamp: 'Today, 04:12 AM', note: 'Visa checkout verified' },
];

export const ADMIN_INITIAL_REFERRAL_SETTINGS: AdminReferralSettings = {
  commissionPercent: 15,
  minWithdrawalUsd: 25,
  signupBonusUsd: 2.5,
  attributionWindowDays: 90,
  payoutFrequency: 'instant',
};

export const ADMIN_INITIAL_BONUS_CAMPAIGNS: AdminBonusCampaign[] = [
  { id: 'camp_1', name: 'Q4 Agency Partner Tier (+5% Boost)', bonusPercent: 20, minReferrals: 25, rewardUsd: 100, endsAt: '2026-12-31', active: true },
  { id: 'camp_2', name: 'Q4 Volume Affiliate Bounty', bonusPercent: 18, minReferrals: 10, rewardUsd: 40, endsAt: '2026-11-30', active: true },
];

export const ADMIN_REFERRAL_LEADERBOARD: AdminReferralLeaderItem[] = [
  { rank: 1, username: 'erostova_qa', email: 'elena.rostova@fintech-ventures.de', country: '🇩🇪 Germany', referralsCount: 34, conversionRate: 58.0, volumeGeneratedUsd: 1989.3, commissionEarnedUsd: 298.4 },
  { rank: 2, username: 'alex_wright', email: 'alex.wright@buildscale.io', country: '🇺🇸 United States', referralsCount: 19, conversionRate: 49.0, volumeGeneratedUsd: 830.0, commissionEarnedUsd: 124.5 },
  { rank: 3, username: 'tunde_lagos', email: 'tunde@lagosgrowth.co', country: '🇳🇬 Nigeria', referralsCount: 11, conversionRate: 44.5, volumeGeneratedUsd: 281.0, commissionEarnedUsd: 42.15 },
];

export const ADMIN_INITIAL_COUPONS: AdminCouponItem[] = [
  { id: 'acpn_1', code: 'WELCOME50', campaignName: 'First Deposit Activation', discountPercent: 50, maxUses: 1000, usedCount: 421, minSpendUsd: 5.0, expiresAt: '2026-12-31', status: 'active' },
  { id: 'acpn_2', code: 'VIPDEV20', campaignName: 'VIP Volume Month', discountPercent: 20, maxUses: 5000, usedCount: 1842, minSpendUsd: 20.0, expiresAt: '2026-11-30', status: 'active' },
  { id: 'acpn_3', code: 'AFRICAPRO25', campaignName: 'Paystack Launch Campaign', discountPercent: 25, maxUses: 2000, usedCount: 890, minSpendUsd: 10.0, expiresAt: '2026-10-15', status: 'expired' },
];

export const ADMIN_INITIAL_TICKETS: AdminSupportTicket[] = [
  {
    id: 'atkt_1',
    ticketNumber: 'TKT-9041',
    userEmail: 'alex.wright@buildscale.io',
    userName: 'Alexander Wright',
    subject: 'WhatsApp business code delayed on Canada route',
    category: 'sms_delivery',
    priority: 'high',
    status: 'in_progress',
    assignedTo: 'Marcus Vance',
    createdAt: '1 hour ago',
    updatedAt: '18 mins ago',
    messages: [
      { id: 'am_1', sender: 'user', senderName: 'Alexander Wright', text: 'The Canadian number +1 604 892 1102 did not receive WhatsApp OTP within 3 minutes.', timestamp: '1 hour ago' },
      { id: 'am_2', sender: 'admin', senderName: 'Marcus Vance', text: 'We switched this destination pool from SMS-Man to 5SIM Tier-1 and verified auto-refund eligibility.', timestamp: '20 mins ago' },
    ],
    internalNotes: [
      { id: 'an_1', author: 'Marcus Vance', text: 'NOC confirmed SMS-Man CA latency spiked to 290ms. Keep 5SIM as priority #1 for CA WhatsApp.', timestamp: '22 mins ago' },
    ],
  },
  {
    id: 'atkt_2',
    ticketNumber: 'TKT-9038',
    userEmail: 'tunde@lagosgrowth.co',
    userName: 'Tunde Adebayo',
    subject: 'Manual Flutterwave wire approval pending confirmation',
    category: 'billing',
    priority: 'urgent',
    status: 'open',
    assignedTo: 'Finance Ops',
    createdAt: '28 mins ago',
    updatedAt: '14 mins ago',
    messages: [
      { id: 'am_3', sender: 'user', senderName: 'Tunde Adebayo', text: 'Uploaded bank wire slip WIRE-994021-EU for $250 deposit. Waiting for payment verification.', timestamp: '28 mins ago' },
    ],
    internalNotes: [
      { id: 'an_2', author: 'Finance Ops', text: 'Verify settlement reference in Flutterwave dashboard before approving in Payment Management.', timestamp: '14 mins ago' },
    ],
  },
];

export const ADMIN_INITIAL_CMS: AdminCmsConfig = {
  homepageHeadline: 'Instant Virtual Numbers for Global SMS Verification.',
  homepageSubheadline: 'Provision real SIM-backed numbers across 180+ countries in under 3 seconds directly from the web or Android dashboard.',
  announcementBanner: '5SIM + SMS-Activate + Tiger SMS Auto-Failover Cluster Operating at 99.82% Delivery SLA',
  announcementActive: true,
  contactEmail: 'enterprise@numbernest.com',
  supportPhone: '+1 (415) 890-4410',
  officeAddress: '548 Market St, Suite 41200, San Francisco, CA 94104',
  seoTitle: 'NumberNest — Global Virtual Phone Numbers & SMS OTP Verification',
  seoDescription: 'Instant virtual numbers from 180+ countries for WhatsApp, Telegram, Facebook, Google, and enterprise SMS verification.',
  seoKeywords: 'virtual phone number, sms verification, disposable mobile number, otp inbox, 5sim, sms-activate',
  ogImageUrl: 'https://numbernest.com/og-cover-2026.png',
  testimonials: [
    { id: 'test_1', author: 'Elena Rostova', role: 'VP of QA Engineering', company: 'FinTech Ventures GmbH', quote: 'Our QA onboarding suite runs 4,000 OTP checks weekly with near-zero flakiness thanks to NumberNest multi-carrier failover.', rating: 5, featured: true },
    { id: 'test_2', author: 'Tunde Adebayo', role: 'Growth Lead', company: 'Lagos Growth Collective', quote: 'Native Paystack and Flutterwave NGN funding made scaling regional verification effortless for our agency.', rating: 5, featured: true },
  ],
  blogPosts: [
    { id: 'ablog_1', title: 'Why QA Teams Are Switching to Real-Time Virtual Numbers for Multi-Region Testing', slug: 'virtual-numbers-qa-testing', category: 'Operations Guide', author: 'Elena Vance', status: 'published', publishedAt: 'Nov 10, 2026', excerpt: 'Using non-VoIP carrier pools for global onboarding verification.' },
    { id: 'ablog_2', title: 'Sub-3-Second SMS Routing: Multi-Carrier Failover Across 5SIM & Tiger SMS', slug: 'sub-3s-sms-failover-architecture', category: 'Engineering', author: 'Marcus Chen', status: 'published', publishedAt: 'Nov 04, 2026', excerpt: 'Carrier health probes and Laravel Reverb WebSocket dispatchers.' },
  ],
};

export const ADMIN_INITIAL_LOGS: AdminSystemLog[] = [
  { id: 'alog_1', type: 'activity', actor: 'alex.wright@buildscale.io', action: 'NUMBER_PURCHASED', target: '+1 (415) 892-4109 (WhatsApp)', ipAddress: '192.178.4.112', status: 'success', details: 'Allocated via 5SIM Priority #1 ($1.06)', timestamp: '3 mins ago' },
  { id: 'alog_2', type: 'login', actor: 'marcus.vance@numbernest.com', action: 'ADMIN_SESSION_STARTED', target: '/admin/dashboard', ipAddress: '198.51.100.42', status: 'success', details: 'Sanctum Admin Guard verified · Remember Me enabled', timestamp: '11 mins ago' },
  { id: 'alog_3', type: 'security', actor: '45.142.212.18', action: 'BRUTE_FORCE_BLOCKED', target: '/api/v1/admin/login', ipAddress: '45.142.212.18', status: 'error', details: 'Auto-throttled 15 invalid login attempts from proxy subnet', timestamp: '26 mins ago' },
  { id: 'alog_4', type: 'audit', actor: 'marcus.vance@numbernest.com', action: 'PROVIDER_FAILOVER_UPDATED', target: 'SMS-Man Priority #4', ipAddress: '198.51.100.42', status: 'warning', details: 'Demoted SMS-Man weight from 20% to 10% due to 285ms latency spike', timestamp: '45 mins ago' },
];

export const ADMIN_REPORT_SERIES = {
  monthlyRevenue: [
    { month: 'Jun', revenue: 94200, profit: 26376, orders: 84200, users: 1840 },
    { month: 'Jul', revenue: 108400, profit: 30352, orders: 95100, users: 2410 },
    { month: 'Aug', revenue: 115900, profit: 32452, orders: 102400, users: 3120 },
    { month: 'Sep', revenue: 129600, profit: 36288, orders: 114800, users: 4080 },
    { month: 'Oct', revenue: 138400, profit: 38752, orders: 121900, users: 4920 },
    { month: 'Nov', revenue: 148920, profit: 41720, orders: 128491, users: 5840 },
  ],
  dailySales: [
    { day: 'Mon', sales: 18400, profit: 5152, orders: 16200 },
    { day: 'Tue', sales: 21200, profit: 5936, orders: 18450 },
    { day: 'Wed', sales: 19800, profit: 5544, orders: 17100 },
    { day: 'Thu', sales: 24500, profit: 6860, orders: 21400 },
    { day: 'Fri', sales: 26900, profit: 7532, orders: 23800 },
    { day: 'Sat', sales: 22100, profit: 6188, orders: 19200 },
    { day: 'Sun', sales: 28400, profit: 7952, orders: 25100 },
  ],
};
