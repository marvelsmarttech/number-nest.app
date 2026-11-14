import { Country, Service, BlogPost, VirtualNumberOrder, WalletTransaction } from '../types';

/**
 * Concise sample catalog & placeholder fixtures for UI layout preview.
 * All production records, balances, and real-time SMS payloads load from Laravel 12 REST + Reverb.
 */

export const COUNTRIES_DATA: Country[] = [
  { id: 'us', code: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸', continent: 'Americas', stockCount: 14820, basePrice: 0.85, successRate: 99.8, popular: true },
  { id: 'gb', code: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧', continent: 'Europe', stockCount: 9450, basePrice: 0.95, successRate: 99.5, popular: true },
  { id: 'de', code: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪', continent: 'Europe', stockCount: 7120, basePrice: 1.10, successRate: 99.4, popular: true },
  { id: 'ca', code: 'CA', name: 'Canada', dialCode: '+1', flag: '🇨🇦', continent: 'Americas', stockCount: 6840, basePrice: 0.90, successRate: 99.7, popular: true },
  { id: 'fr', code: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷', continent: 'Europe', stockCount: 5210, basePrice: 1.05, successRate: 99.2, popular: true },
  { id: 'nl', code: 'NL', name: 'Netherlands', dialCode: '+31', flag: '🇳🇱', continent: 'Europe', stockCount: 4600, basePrice: 1.15, successRate: 99.6, popular: true },
  { id: 'br', code: 'BR', name: 'Brazil', dialCode: '+55', flag: '🇧🇷', continent: 'Americas', stockCount: 8930, basePrice: 0.70, successRate: 98.9, popular: true },
  { id: 'in', code: 'IN', name: 'India', dialCode: '+91', flag: '🇮🇳', continent: 'Asia', stockCount: 16400, basePrice: 0.65, successRate: 99.1, popular: true },
  { id: 'ng', code: 'NG', name: 'Nigeria', dialCode: '+234', flag: '🇳🇬', continent: 'Africa', stockCount: 6100, basePrice: 0.75, successRate: 98.7, popular: true },
  { id: 'au', code: 'AU', name: 'Australia', dialCode: '+61', flag: '🇦🇺', continent: 'Oceania', stockCount: 5400, basePrice: 1.30, successRate: 99.6, popular: true },
  { id: 'sg', code: 'SG', name: 'Singapore', dialCode: '+65', flag: '🇸🇬', continent: 'Asia', stockCount: 3200, basePrice: 1.45, successRate: 99.9, popular: true },
  { id: 'za', code: 'ZA', name: 'South Africa', dialCode: '+27', flag: '🇿🇦', continent: 'Africa', stockCount: 4200, basePrice: 0.80, successRate: 98.9, popular: false },
];

export const SERVICES_DATA: Service[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    category: 'Messaging',
    iconKey: 'MessageSquare',
    priceMultiplier: 1.25,
    description: 'Instant SMS verification code for WhatsApp and WhatsApp Business',
    popular: true,
    successRate: 99.7,
  },
  {
    id: 'telegram',
    name: 'Telegram',
    category: 'Messaging',
    iconKey: 'Send',
    priceMultiplier: 1.20,
    description: 'Login and signup activation code for Telegram Messenger',
    popular: true,
    successRate: 99.9,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    category: 'Social',
    iconKey: 'Share2',
    priceMultiplier: 1.15,
    description: 'Instant OTP verification for Facebook & Messenger accounts',
    popular: true,
    successRate: 99.5,
  },
  {
    id: 'google',
    name: 'Google / Gmail',
    category: 'Tech & Cloud',
    iconKey: 'Mail',
    priceMultiplier: 1.15,
    description: 'Phone verification for Google accounts, YouTube, Gmail, and Workspace',
    popular: true,
    successRate: 99.6,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'Social',
    iconKey: 'Camera',
    priceMultiplier: 1.10,
    description: 'Verify Instagram accounts, creator profiles, and Threads',
    popular: true,
    successRate: 99.4,
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    category: 'Social',
    iconKey: 'Video',
    priceMultiplier: 1.10,
    description: 'Verify creator, business, and viewer accounts globally',
    popular: true,
    successRate: 99.3,
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'Messaging',
    iconKey: 'Radio',
    priceMultiplier: 1.15,
    description: 'Phone verification required by protected Discord communities',
    popular: true,
    successRate: 99.5,
  },
  {
    id: 'binance',
    name: 'Binance',
    category: 'Crypto & Finance',
    iconKey: 'Coins',
    priceMultiplier: 1.40,
    description: 'Exchange KYC & SMS security verification',
    popular: true,
    successRate: 99.5,
  },
  {
    id: 'paypal',
    name: 'PayPal',
    category: 'Crypto & Finance',
    iconKey: 'CreditCard',
    priceMultiplier: 1.45,
    description: 'Account creation, merchant setup, and 2-step verification',
    popular: true,
    successRate: 99.1,
  },
  {
    id: 'amazon',
    name: 'Amazon',
    category: 'Shopping',
    iconKey: 'ShoppingBag',
    priceMultiplier: 1.20,
    description: 'Amazon buyer & seller central OTP confirmation',
    popular: true,
    successRate: 99.4,
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    category: 'Tech & Cloud',
    iconKey: 'LayoutGrid',
    priceMultiplier: 1.10,
    description: 'Outlook, Azure, Xbox Live, and Microsoft 365 verification',
    popular: true,
    successRate: 99.6,
  },
  {
    id: 'apple',
    name: 'Apple ID',
    category: 'Tech & Cloud',
    iconKey: 'Smartphone',
    priceMultiplier: 1.30,
    description: 'iCloud, App Store, and Apple account setup verification',
    popular: true,
    successRate: 99.3,
  },
  {
    id: 'uber',
    name: 'Uber',
    category: 'Other',
    iconKey: 'Car',
    priceMultiplier: 1.10,
    description: 'Passenger and Uber Eats driver registration OTP',
    popular: false,
    successRate: 99.2,
  },
  {
    id: 'airbnb',
    name: 'Airbnb',
    category: 'Other',
    iconKey: 'Home',
    priceMultiplier: 1.20,
    description: 'Host and guest account identity verification',
    popular: false,
    successRate: 98.9,
  },
  {
    id: 'steam',
    name: 'Steam',
    category: 'Entertainment',
    iconKey: 'Gamepad2',
    priceMultiplier: 1.05,
    description: 'Steam Guard mobile authenticator and market activation',
    popular: false,
    successRate: 99.7,
  },
  {
    id: 'wechat',
    name: 'WeChat',
    category: 'Messaging',
    iconKey: 'MessageCircle',
    priceMultiplier: 1.50,
    description: 'WeChat international registration and security verification',
    popular: false,
    successRate: 97.8,
  },
];

export const INITIAL_ORDERS: VirtualNumberOrder[] = [
  {
    id: 'ord_active_9041',
    orderId: 'NN-2026-9041',
    country: COUNTRIES_DATA[0], // US
    service: SERVICES_DATA[0], // WhatsApp
    phoneNumber: '+1 (415) 892-4109',
    price: 1.06,
    quantity: 1,
    status: 'active',
    createdAt: Date.now() - 1000 * 60 * 3,
    expiresAt: Date.now() + 1000 * 60 * 17,
    smsList: [],
    providerId: '5sim',
    externalId: '5sim_ord_994182',
    extendedCount: 0,
    timeline: [
      {
        id: 'tl_9041_1',
        title: 'Virtual Number Allocated',
        detail: 'Assigned +1 (415) 892-4109 from US mobile pool',
        timestamp: '3 mins ago',
        type: 'allocated',
      },
      {
        id: 'tl_9041_2',
        title: 'SMS Listener Active',
        detail: 'Subscribed to Laravel Reverb channel for WhatsApp OTP',
        timestamp: '3 mins ago',
        type: 'carrier',
      },
    ],
  },
  {
    id: 'ord_done_8832',
    orderId: 'NN-2026-8832',
    country: COUNTRIES_DATA[1], // UK
    service: SERVICES_DATA[1], // Telegram
    phoneNumber: '+44 7700 900814',
    price: 1.14,
    quantity: 1,
    status: 'received',
    createdAt: Date.now() - 1000 * 60 * 25,
    expiresAt: Date.now() - 1000 * 60 * 5,
    providerId: 'sms_activate',
    externalId: 'act_ord_77192',
    smsList: [
      {
        id: 'sms_tg_1',
        sender: 'Telegram',
        text: 'Telegram code: 58392. Use this code to confirm login.',
        otpCode: '58392',
        receivedAt: '22 mins ago',
      },
    ],
    timeline: [
      {
        id: 'tl_8832_1',
        title: 'Virtual Number Allocated',
        detail: 'Assigned +44 7700 900814 for Telegram',
        timestamp: '25 mins ago',
        type: 'allocated',
      },
      {
        id: 'tl_8832_2',
        title: 'OTP Verification Received',
        detail: 'Code 58392 delivered and extracted automatically',
        timestamp: '22 mins ago',
        type: 'sms',
      },
    ],
  },
  {
    id: 'ord_exp_7914',
    orderId: 'NN-2026-7914',
    country: COUNTRIES_DATA[3], // CA
    service: SERVICES_DATA[3], // Google / Gmail
    phoneNumber: '+1 (604) 892-1102',
    price: 1.04,
    quantity: 1,
    status: 'expired',
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
    expiresAt: Date.now() - 1000 * 60 * 60 * 4.5,
    providerId: 'sms_man',
    externalId: 'sman_77102',
    smsList: [],
    timeline: [
      {
        id: 'tl_7914_1',
        title: 'Virtual Number Allocated',
        detail: 'Assigned +1 (604) 892-1102 for Google / Gmail',
        timestamp: '5 hours ago',
        type: 'allocated',
      },
      {
        id: 'tl_7914_2',
        title: 'Rental Window Expired',
        detail: 'No SMS arrived within 20m window; eligible for backend refund',
        timestamp: '4 hours ago',
        type: 'expired',
      },
    ],
  },
];

export const INITIAL_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'tx_dep_3',
    type: 'deposit',
    amount: 50.00,
    description: 'Wallet funding via Stripe Card',
    status: 'completed',
    timestamp: 'Today, 04:12 AM',
    paymentMethod: 'Credit Card (Stripe)',
    gateway: 'stripe',
    referenceId: 'ch_stripe_98412891',
  },
  {
    id: 'tx_buy_2',
    type: 'purchase',
    amount: -1.06,
    description: 'Virtual Number - WhatsApp (United States)',
    status: 'completed',
    timestamp: 'Today, 05:35 AM',
    referenceId: 'NN-2026-9041',
  },
  {
    id: 'tx_buy_1',
    type: 'purchase',
    amount: -1.14,
    description: 'Virtual Number - Telegram (United Kingdom)',
    status: 'completed',
    timestamp: 'Today, 05:13 AM',
    referenceId: 'NN-2026-8832',
  },
  {
    id: 'tx_dep_paystack',
    type: 'deposit',
    amount: 25.00,
    description: 'Wallet deposit via Paystack (NGN 40,250)',
    status: 'completed',
    timestamp: 'Yesterday, 08:30 PM',
    paymentMethod: 'Paystack Checkout',
    gateway: 'paystack',
    referenceId: 'pstk_ref_992147',
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog_1',
    title: 'Why QA Teams Are Switching to Real-Time Virtual Numbers for Automated Testing',
    excerpt: 'How leading engineering and QA teams use dedicated virtual numbers for multi-region onboarding verification suites.',
    category: 'Operations Guide',
    readTime: '4 min read',
    date: 'Nov 10, 2026',
    author: 'Elena Vance, Head of Platform',
  },
  {
    id: 'blog_2',
    title: 'Sub-3-Second SMS Routing: Multi-Carrier Failover Across Direct Telecom Pools',
    excerpt: 'An inside look at our carrier multiplexing layer and how automated failover maximizes verification completion.',
    category: 'Infrastructure',
    readTime: '6 min read',
    date: 'Nov 04, 2026',
    author: 'Marcus Chen, Principal Telecom Architect',
  },
  {
    id: 'blog_3',
    title: 'Protecting Your Digital Identity: The Case for Dedicated Disposable Verification Numbers',
    excerpt: 'Why sharing your real personal phone number with online services exposes you to SIM-swapping and credential leaks.',
    category: 'Privacy & Security',
    readTime: '5 min read',
    date: 'Oct 28, 2026',
    author: 'Sarah Jenkins, Security Researcher',
  },
];

export const FAQS_DATA = [
  {
    q: 'How fast do SMS verification codes arrive?',
    a: 'SMS codes arrive on average within 2 to 5 seconds. Direct carrier routes connect to local telecommunication networks, and the web and mobile inboxes update in real-time via persistent connections.',
  },
  {
    q: 'What happens if I do not receive an SMS verification code?',
    a: 'If no SMS arrives within the 20-minute rental window, you can release the number or submit a refund request so the backend verifies and credits your balance.',
  },
  {
    q: 'Can I use NumberNest numbers for WhatsApp, Telegram, and Google?',
    a: 'Yes. We provide dedicated non-VoIP mobile numbers optimized for WhatsApp, Telegram, Facebook, Instagram, Google, Binance, and more verified platforms.',
  },
  {
    q: 'What payment methods do you support for wallet funding?',
    a: 'We support Credit/Debit Cards via Stripe, Cryptocurrency (USDT TRC20/ERC20, Bitcoin, Ethereum), Paystack, Flutterwave, and manual bank wire transfers.',
  },
];

export const INITIAL_USER_SESSIONS = [
  {
    id: 'sess_cur_1',
    deviceName: 'MacBook Pro 16" (macOS Sonoma)',
    browser: 'Chrome 128.0 (Current Session)',
    ipAddress: '192.178.4.112',
    location: 'San Francisco, CA, USA',
    lastActive: 'Active Now',
    isCurrent: true,
    trusted: true,
    deviceType: 'desktop' as const,
    os: 'macOS 14.6',
    signedInAt: 'Today, 08:30 AM',
  },
  {
    id: 'sess_prev_2',
    deviceName: 'iPhone 15 Pro (iOS 17.5)',
    browser: 'NumberNest Mobile App',
    ipAddress: '172.56.21.84',
    location: 'San Jose, CA, USA',
    lastActive: '2 hours ago',
    isCurrent: false,
    trusted: true,
    deviceType: 'mobile' as const,
    os: 'iOS 17.5',
    signedInAt: 'Yesterday, 10:14 PM',
  },
];

export const INITIAL_LOGIN_HISTORY = [
  {
    id: 'lh_1',
    timestamp: 'Today, 08:30 AM',
    ipAddress: '192.178.4.112',
    location: 'San Francisco, CA, USA',
    device: 'Chrome on macOS',
    status: 'success' as const,
  },
  {
    id: 'lh_2',
    timestamp: 'Yesterday, 10:14 PM',
    ipAddress: '172.56.21.84',
    location: 'San Jose, CA, USA',
    device: 'Mobile Native App',
    status: 'success' as const,
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif_1',
    type: 'sms' as const,
    title: 'New Verification Code Received',
    message: 'Telegram verification code 58392 received on +44 7700 900814.',
    timestamp: '22m ago',
    read: false,
    linkView: 'inbox',
  },
  {
    id: 'notif_2',
    type: 'deposit' as const,
    title: 'Wallet Funded ($50.00)',
    message: 'Your Stripe payment was confirmed and $50.00 was credited to your balance.',
    timestamp: '2h ago',
    read: false,
    linkView: 'wallet',
  },
  {
    id: 'notif_3',
    type: 'security' as const,
    title: 'New Device Recognized',
    message: 'MacBook Pro in San Francisco logged in using Two-Factor Authentication.',
    timestamp: '2d ago',
    read: true,
    linkView: 'profile',
  },
];

export const INITIAL_TEAM_MEMBERS = [
  {
    id: 'tm_1',
    name: 'Alexander Wright',
    email: 'alex.wright@buildscale.io',
    role: 'owner' as const,
    avatarUrl: '/src/assets/images/avatar_engineer_user_1794490725626.jpg',
    joinedAt: 'Jan 2026',
    monthlySpendLimit: 5000,
    spentThisMonth: 840,
    status: 'active' as const,
  },
  {
    id: 'tm_2',
    name: 'Sarah Connor',
    email: 'sarah.c@buildscale.io',
    role: 'admin' as const,
    avatarUrl: 'https://images.unsplash.com/placeholder-avatar-1',
    joinedAt: 'Feb 2026',
    monthlySpendLimit: 2000,
    spentThisMonth: 412,
    status: 'active' as const,
  },
];

export const INITIAL_TEAM_LOGS = [
  {
    id: 'tlog_1',
    memberId: 'tm_1',
    memberName: 'Alexander Wright',
    action: 'Submitted Wallet Top-Up',
    details: 'Requested $1,000 corporate wallet deposit via Stripe',
    timestamp: '2 hours ago',
    ipAddress: '192.178.4.112',
  },
  {
    id: 'tlog_2',
    memberId: 'tm_2',
    memberName: 'Sarah Connor',
    action: 'Adjusted Spend Limit',
    details: 'Set monthly team cap to $2,000',
    timestamp: '1 day ago',
    ipAddress: '172.56.21.84',
  },
];

export const INITIAL_COUPONS = [
  {
    id: 'cpn_1',
    code: 'WELCOME50',
    discountPercent: 50,
    maxUses: 1000,
    usedCount: 421,
    validUntil: '2026-12-31',
    status: 'active' as const,
    minSpend: 5.00,
  },
  {
    id: 'cpn_2',
    code: 'VIPDEV20',
    discountPercent: 20,
    maxUses: 5000,
    usedCount: 1842,
    validUntil: '2026-11-30',
    status: 'active' as const,
    minSpend: 20.00,
  },
];

export const INITIAL_SUPPORT_TICKETS = [
  {
    id: 'tkt_1',
    ticketNumber: 'TKT-9041',
    subject: 'WhatsApp business code delayed on Canada route',
    category: 'sms_delivery' as const,
    status: 'in_progress' as const,
    priority: 'high' as const,
    createdAt: '1 hour ago',
    updatedAt: '20 mins ago',
    messages: [
      {
        id: 'msg_1',
        sender: 'user' as const,
        senderName: 'Alexander Wright',
        text: 'Hello team, the Canadian number +1 604 892 1102 did not receive WhatsApp OTP within 3 minutes.',
        timestamp: '1 hour ago',
      },
      {
        id: 'msg_2',
        sender: 'agent' as const,
        senderName: 'Support Agent Marcus',
        text: 'Hi Alexander, our operations team has switched this pool route. Please submit a refund claim or retry a new number.',
        timestamp: '20 mins ago',
      },
    ],
  },
];

export const INITIAL_WHITELABEL_CONFIG = {
  customDomain: 'verify.cloudscale-sms.com',
  brandName: 'CloudScale OTP',
  logoUrl: '',
  accentColor: '#6366f1',
  priceMarkupPercent: 30,
  supportEmail: 'support@cloudscale-sms.com',
  status: 'active' as const,
  monthlyActiveUsers: 1420,
};

export const MONTHLY_SPENDING_DATA = [
  { month: 'Jun', deposits: 120.0, spend: 68.4, refunds: 4.2, ordersCount: 64 },
  { month: 'Jul', deposits: 150.0, spend: 94.2, refunds: 6.5, ordersCount: 89 },
  { month: 'Aug', deposits: 100.0, spend: 82.5, refunds: 3.1, ordersCount: 77 },
  { month: 'Sep', deposits: 200.0, spend: 138.9, refunds: 8.4, ordersCount: 128 },
  { month: 'Oct', deposits: 175.0, spend: 121.6, refunds: 5.8, ordersCount: 112 },
  { month: 'Nov', deposits: 75.0, spend: 46.5, refunds: 2.3, ordersCount: 44 },
];
