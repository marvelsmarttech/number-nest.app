import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  AdminAuthRoute,
  AdminSectionKey,
  AdminSession,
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
  AdminTestimonial,
  AdminCmsBlogPost,
} from '../types/admin';
import {
  ADMIN_INITIAL_USERS,
  ADMIN_INITIAL_NUMBERS,
  ADMIN_INITIAL_PROVIDERS,
  ADMIN_INITIAL_PAYMENTS,
  ADMIN_INITIAL_REFERRAL_SETTINGS,
  ADMIN_INITIAL_BONUS_CAMPAIGNS,
  ADMIN_REFERRAL_LEADERBOARD,
  ADMIN_INITIAL_COUPONS,
  ADMIN_INITIAL_TICKETS,
  ADMIN_INITIAL_CMS,
  ADMIN_INITIAL_LOGS,
} from '../data/adminMockData';
import { adminApi, getStoredAdminSession } from '../services/adminApi';
import { useApp } from './AppContext';

interface AdminContextType {
  // Routing & Auth
  isAdminMode: boolean;
  adminRoute: AdminAuthRoute;
  activeSection: AdminSectionKey;
  enterAdminPortal: (targetRoute?: AdminAuthRoute) => void;
  exitAdminPortal: () => void;
  navigateAdminRoute: (route: AdminAuthRoute) => void;
  setActiveSection: (section: AdminSectionKey) => void;

  adminSession: AdminSession | null;
  isAdminAuthenticated: boolean;
  pendingAdminResetEmail: string | null;
  adminLogin: (email: string, password: string, rememberMe: boolean) => Promise<boolean>;
  adminForgotPassword: (email: string) => Promise<void>;
  adminResetPassword: (token: string, newPassword: string) => Promise<boolean>;
  adminLogout: () => Promise<void>;

  // Loading & Error UI States
  isLoadingSection: boolean;
  sectionError: string | null;
  triggerSectionLoading: () => void;
  triggerSimulatedError: (msg?: string | null) => void;

  // Engine switches
  autoFailoverEnabled: boolean;
  toggleAutoFailover: () => void;
  loadBalancingEnabled: boolean;
  toggleLoadBalancing: () => void;

  // Users CRUD
  managedUsers: AdminManagedUser[];
  updateUserStatus: (userId: string, status: 'active' | 'suspended' | 'banned') => void;
  updateUserKyc: (userId: string, kyc: AdminManagedUser['kycStatus']) => void;
  adjustUserWallet: (userId: string, delta: number, reason: string) => void;

  // Numbers CRUD
  managedNumbers: AdminVirtualNumber[];
  addVirtualNumber: (num: Omit<AdminVirtualNumber, 'id' | 'createdAt'>) => void;
  bulkUploadNumbers: (csvText: string) => number;
  updateVirtualNumber: (id: string, updates: Partial<AdminVirtualNumber>) => void;
  deleteVirtualNumber: (id: string) => void;

  // Providers
  adminProviders: AdminSmsProvider[];
  toggleAdminProviderHealth: (id: string) => void;
  toggleProviderFailover: (id: string) => void;
  reorderAdminProviderPriority: (id: string, direction: 'up' | 'down') => void;
  updateProviderWeight: (id: string, weight: number) => void;
  pingAdminProvider: (id: string) => Promise<void>;

  // Payments
  adminPayments: AdminPaymentItem[];
  resolveAdminPayment: (id: string, decision: 'approved' | 'rejected') => void;

  // Referrals
  referralSettings: AdminReferralSettings;
  updateReferralSettings: (updates: Partial<AdminReferralSettings>) => void;
  bonusCampaigns: AdminBonusCampaign[];
  toggleBonusCampaign: (id: string) => void;
  addBonusCampaign: (campaign: Omit<AdminBonusCampaign, 'id'>) => void;
  referralLeaderboard: AdminReferralLeaderItem[];

  // Coupons
  adminCoupons: AdminCouponItem[];
  addAdminCoupon: (coupon: Omit<AdminCouponItem, 'id' | 'usedCount'>) => void;
  updateAdminCoupon: (id: string, updates: Partial<AdminCouponItem>) => void;
  deleteAdminCoupon: (id: string) => void;

  // Support Tickets
  adminTickets: AdminSupportTicket[];
  replyToAdminTicket: (ticketId: string, text: string) => void;
  addInternalTicketNote: (ticketId: string, text: string) => void;
  updateAdminTicketStatus: (ticketId: string, status: AdminSupportTicket['status']) => void;

  // CMS
  cmsConfig: AdminCmsConfig;
  updateCmsConfig: (updates: Partial<AdminCmsConfig>) => void;
  addTestimonial: (item: Omit<AdminTestimonial, 'id'>) => void;
  deleteTestimonial: (id: string) => void;
  addBlogPost: (post: Omit<AdminCmsBlogPost, 'id'>) => void;
  deleteBlogPost: (id: string) => void;

  // System Logs
  systemLogs: AdminSystemLog[];
  appendSystemLog: (log: Omit<AdminSystemLog, 'id' | 'timestamp'>) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const detectInitialAdminRoute = (): { isAdmin: boolean; route: AdminAuthRoute } => {
  if (typeof window === 'undefined') return { isAdmin: false, route: '/admin/login' };
  const path = window.location.pathname;
  if (path.startsWith('/admin')) {
    if (path === '/admin/forgot-password') return { isAdmin: true, route: '/admin/forgot-password' };
    if (path === '/admin/reset-password') return { isAdmin: true, route: '/admin/reset-password' };
    if (path === '/admin/dashboard') return { isAdmin: true, route: '/admin/dashboard' };
    return { isAdmin: true, route: '/admin/login' };
  }
  return { isAdmin: false, route: '/admin/login' };
};

export const AdminProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { addToast, setCurrentView } = useApp();

  const initialRoute = detectInitialAdminRoute();
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() => getStoredAdminSession());
  const isAdminAuthenticated = Boolean(adminSession?.token);

  const [isAdminMode, setIsAdminMode] = useState<boolean>(initialRoute.isAdmin);
  const [adminRoute, setAdminRoute] = useState<AdminAuthRoute>(() => {
    if (initialRoute.route === '/admin/dashboard' && !getStoredAdminSession()) {
      return '/admin/login';
    }
    if (initialRoute.isAdmin && getStoredAdminSession() && initialRoute.route === '/admin/login') {
      return '/admin/dashboard';
    }
    return initialRoute.route;
  });
  const [activeSection, setActiveSectionState] = useState<AdminSectionKey>('overview');
  const [pendingAdminResetEmail, setPendingAdminResetEmail] = useState<string | null>(null);

  // Loading & Error UI states
  const [isLoadingSection, setIsLoadingSection] = useState(false);
  const [sectionError, setSectionError] = useState<string | null>(null);

  // Engine toggles
  const [autoFailoverEnabled, setAutoFailoverEnabled] = useState(true);
  const [loadBalancingEnabled, setLoadBalancingEnabled] = useState(true);

  // Domain States
  const [managedUsers, setManagedUsers] = useState<AdminManagedUser[]>(ADMIN_INITIAL_USERS);
  const [managedNumbers, setManagedNumbers] = useState<AdminVirtualNumber[]>(ADMIN_INITIAL_NUMBERS);
  const [adminProviders, setAdminProviders] = useState<AdminSmsProvider[]>(ADMIN_INITIAL_PROVIDERS);
  const [adminPayments, setAdminPayments] = useState<AdminPaymentItem[]>(ADMIN_INITIAL_PAYMENTS);
  const [referralSettings, setReferralSettings] = useState<AdminReferralSettings>(ADMIN_INITIAL_REFERRAL_SETTINGS);
  const [bonusCampaigns, setBonusCampaigns] = useState<AdminBonusCampaign[]>(ADMIN_INITIAL_BONUS_CAMPAIGNS);
  const [referralLeaderboard] = useState<AdminReferralLeaderItem[]>(ADMIN_REFERRAL_LEADERBOARD);
  const [adminCoupons, setAdminCoupons] = useState<AdminCouponItem[]>(ADMIN_INITIAL_COUPONS);
  const [adminTickets, setAdminTickets] = useState<AdminSupportTicket[]>(ADMIN_INITIAL_TICKETS);
  const [cmsConfig, setCmsConfig] = useState<AdminCmsConfig>(ADMIN_INITIAL_CMS);
  const [systemLogs, setSystemLogs] = useState<AdminSystemLog[]>(ADMIN_INITIAL_LOGS);

  // Sync browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.startsWith('/admin')) {
        setIsAdminMode(true);
        if (path === '/admin/forgot-password') setAdminRoute('/admin/forgot-password');
        else if (path === '/admin/reset-password') setAdminRoute('/admin/reset-password');
        else if (path === '/admin/dashboard') {
          setAdminRoute(isAdminAuthenticated ? '/admin/dashboard' : '/admin/login');
        } else {
          setAdminRoute(isAdminAuthenticated ? '/admin/dashboard' : '/admin/login');
        }
      } else {
        setIsAdminMode(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isAdminAuthenticated]);

  const pushPath = (path: string) => {
    try {
      if (window.location.pathname !== path) {
        window.history.pushState({}, '', path);
      }
    } catch {
      // ignore sandbox history constraints
    }
  };

  const navigateAdminRoute = (route: AdminAuthRoute) => {
    if (route === '/admin/dashboard' && !isAdminAuthenticated) {
      setAdminRoute('/admin/login');
      pushPath('/admin/login');
      return;
    }
    setAdminRoute(route);
    pushPath(route);
  };

  const enterAdminPortal = (targetRoute?: AdminAuthRoute) => {
    setIsAdminMode(true);
    const resolved: AdminAuthRoute =
      targetRoute || (isAdminAuthenticated ? '/admin/dashboard' : '/admin/login');
    if (resolved === '/admin/dashboard' && !isAdminAuthenticated) {
      setAdminRoute('/admin/login');
      pushPath('/admin/login');
    } else {
      setAdminRoute(resolved);
      pushPath(resolved);
    }
  };

  const exitAdminPortal = () => {
    setIsAdminMode(false);
    setCurrentView('home');
    pushPath('/');
  };

  const triggerSectionLoading = () => {
    setSectionError(null);
    setIsLoadingSection(true);
    setTimeout(() => {
      setIsLoadingSection(false);
    }, 280);
  };

  const triggerSimulatedError = (msg?: string | null) => {
    setIsLoadingSection(false);
    setSectionError(msg === undefined ? 'Upstream Laravel Admin Gateway (/api/v1/admin) returned HTTP 503 Service Unavailable.' : msg);
  };

  const setActiveSection = (section: AdminSectionKey) => {
    setActiveSectionState(section);
    triggerSectionLoading();
  };

  const appendSystemLog = (log: Omit<AdminSystemLog, 'id' | 'timestamp'>) => {
    setSystemLogs((prev) => [
      { ...log, id: 'alog_' + Date.now(), timestamp: 'Just now' },
      ...prev,
    ]);
  };

  // Admin Auth
  const adminLogin = async (email: string, password: string, rememberMe: boolean) => {
    if (!email.trim() || password.length < 4) {
      addToast('error', 'Authentication Failed', 'Enter a valid admin email and password (min 4 characters).');
      return false;
    }
    const session = await adminApi.login(email, password, rememberMe);
    setAdminSession(session);
    setAdminRoute('/admin/dashboard');
    pushPath('/admin/dashboard');
    appendSystemLog({
      type: 'login',
      actor: email,
      action: 'ADMIN_LOGIN_SUCCESS',
      target: '/admin/dashboard',
      ipAddress: session.admin.lastLoginIp,
      status: 'success',
      details: rememberMe ? 'Persistent 30d Sanctum Admin token issued' : '8h Ephemeral Admin session issued',
    });
    addToast('success', 'Admin Session Authenticated', `Signed in to Enterprise NOC as ${session.admin.name}`);
    return true;
  };

  const adminForgotPassword = async (email: string) => {
    await adminApi.forgotPassword(email);
    setPendingAdminResetEmail(email);
    setAdminRoute('/admin/reset-password');
    pushPath('/admin/reset-password');
    appendSystemLog({
      type: 'security',
      actor: email,
      action: 'ADMIN_PASSWORD_RESET_REQUESTED',
      target: '/admin/forgot-password',
      ipAddress: '198.51.100.42',
      status: 'warning',
      details: 'Admin recovery token ADM-948210 dispatched',
    });
    addToast('success', 'Recovery Token Sent', `Reset instructions dispatched to ${email} (Token: ADM-948210).`);
  };

  const adminResetPassword = async (token: string, newPassword: string) => {
    if (!token.trim() || newPassword.length < 6) {
      addToast('error', 'Invalid Reset Request', 'Provide a valid token and a password of at least 6 characters.');
      return false;
    }
    await adminApi.resetPassword(pendingAdminResetEmail || 'admin@numbernest.com', token, newPassword);
    appendSystemLog({
      type: 'security',
      actor: pendingAdminResetEmail || 'admin@numbernest.com',
      action: 'ADMIN_PASSWORD_UPDATED',
      target: '/admin/reset-password',
      ipAddress: '198.51.100.42',
      status: 'success',
      details: 'Administrator password rotated; old tokens revoked',
    });
    setPendingAdminResetEmail(null);
    setAdminRoute('/admin/login');
    pushPath('/admin/login');
    addToast('success', 'Admin Password Reset', 'Password updated successfully. Sign in with your new credentials.');
    return true;
  };

  const adminLogout = async () => {
    const email = adminSession?.admin.email || 'admin@numbernest.com';
    await adminApi.logout();
    setAdminSession(null);
    setAdminRoute('/admin/login');
    pushPath('/admin/login');
    appendSystemLog({
      type: 'login',
      actor: email,
      action: 'ADMIN_LOGOUT',
      target: '/admin/login',
      ipAddress: '198.51.100.42',
      status: 'success',
      details: 'Admin Sanctum session terminated by operator',
    });
    addToast('info', 'Admin Logged Out', 'Your secure admin session has been revoked.');
  };

  // Engines
  const toggleAutoFailover = () => {
    setAutoFailoverEnabled((prev) => {
      const next = !prev;
      appendSystemLog({
        type: 'audit',
        actor: adminSession?.admin.email || 'admin@numbernest.com',
        action: 'AUTO_FAILOVER_TOGGLED',
        target: 'Routing Engine',
        ipAddress: '198.51.100.42',
        status: next ? 'success' : 'warning',
        details: `Automatic multi-carrier failover set to ${next ? 'ENABLED' : 'DISABLED'}`,
      });
      addToast('info', 'Failover Engine Updated', next ? 'Automatic failover enabled' : 'Automatic failover paused');
      return next;
    });
  };

  const toggleLoadBalancing = () => {
    setLoadBalancingEnabled((prev) => {
      const next = !prev;
      addToast('info', 'Load Balancing Updated', next ? 'Weighted carrier load balancing active' : 'Strict priority order active');
      return next;
    });
  };

  // Users CRUD
  const updateUserStatus = (userId: string, status: 'active' | 'suspended' | 'banned') => {
    const target = managedUsers.find((u) => u.id === userId);
    setManagedUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
    appendSystemLog({
      type: 'audit',
      actor: adminSession?.admin.email || 'admin@numbernest.com',
      action: `USER_${status.toUpperCase()}`,
      target: target?.email || userId,
      ipAddress: '198.51.100.42',
      status: status === 'banned' ? 'error' : status === 'suspended' ? 'warning' : 'success',
      details: `Account state updated to ${status}`,
    });
    addToast('info', 'User Status Updated', `${target?.email || 'User'} is now ${status}.`);
  };

  const updateUserKyc = (userId: string, kycStatus: AdminManagedUser['kycStatus']) => {
    setManagedUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, kycStatus } : u)));
    addToast('success', 'KYC Status Updated', `Verification status changed to ${kycStatus}.`);
  };

  const adjustUserWallet = (_userId: string, _delta: number, _reason: string) => {
    addToast(
      'info',
      'Backend Verification Pending',
      'Payment verification will occur through the backend before this transaction is completed.'
    );
  };

  // Numbers CRUD
  const addVirtualNumber = (num: Omit<AdminVirtualNumber, 'id' | 'createdAt'>) => {
    setManagedNumbers((prev) => [
      { ...num, id: 'anum_' + Date.now(), createdAt: 'Just now' },
      ...prev,
    ]);
    addToast('success', 'Number Added', `${num.phoneNumber} added to carrier inventory.`);
  };

  const bulkUploadNumbers = (csvText: string) => {
    const rawLines = csvText.trim().split('\n').filter((l) => l.trim().length > 0);
    const dataLines = rawLines[0]?.toLowerCase().includes('phone') ? rawLines.slice(1) : rawLines;
    const imported: AdminVirtualNumber[] = dataLines.map((line, i) => {
      const parts = line.split(',').map((p) => p.trim());
      return {
        id: 'anum_bulk_' + Date.now() + '_' + i,
        countryCode: parts[0] || 'US',
        countryName: parts[1] || 'United States',
        countryFlag: parts[2] || '🇺🇸',
        phoneNumber: parts[3] || `+1 (415) 555-${1000 + i}`,
        serviceId: 'whatsapp',
        serviceName: parts[4] || 'WhatsApp',
        provider: (parts[5] as AdminVirtualNumber['provider']) || '5SIM',
        status: 'available',
        price: Number(parts[6]) || 1.05,
        stockCount: 500,
        assignedUserEmail: null,
        expiresAt: 'Ready in Pool',
        createdAt: 'Just now',
      };
    });
    setManagedNumbers((prev) => [...imported, ...prev]);
    appendSystemLog({
      type: 'activity',
      actor: adminSession?.admin.email || 'admin@numbernest.com',
      action: 'BULK_NUMBERS_UPLOADED',
      target: `${imported.length} numbers`,
      ipAddress: '198.51.100.42',
      status: 'success',
      details: `Imported ${imported.length} virtual numbers into active inventory`,
    });
    addToast('success', 'Bulk Upload Complete', `Added ${imported.length} virtual numbers to carrier pool.`);
    return imported.length;
  };

  const updateVirtualNumber = (id: string, updates: Partial<AdminVirtualNumber>) => {
    setManagedNumbers((prev) => prev.map((n) => (n.id === id ? { ...n, ...updates } : n)));
  };

  const deleteVirtualNumber = (id: string) => {
    setManagedNumbers((prev) => prev.filter((n) => n.id !== id));
    addToast('info', 'Number Deleted', 'Removed number from inventory.');
  };

  // Providers
  const toggleAdminProviderHealth = (id: string) => {
    setAdminProviders((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              healthStatus: p.healthStatus === 'healthy' ? 'offline' : 'healthy',
              apiStatus: p.healthStatus === 'healthy' ? 'disconnected' : 'connected',
            }
          : p
      )
    );
    addToast('info', 'Provider Status Toggled', 'Carrier gateway routing status updated.');
  };

  const toggleProviderFailover = (id: string) => {
    setAdminProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, failoverEnabled: !p.failoverEnabled } : p))
    );
  };

  const reorderAdminProviderPriority = (id: string, direction: 'up' | 'down') => {
    setAdminProviders((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      if (idx === -1) return prev;
      if (direction === 'up' && idx === 0) return prev;
      if (direction === 'down' && idx === prev.length - 1) return prev;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[target];
      copy[target] = temp;
      return copy.map((p, i) => ({ ...p, priority: i + 1 }));
    });
    addToast('success', 'Priority Updated', 'Carrier failover hierarchy reordered.');
  };

  const updateProviderWeight = (id: string, weight: number) => {
    setAdminProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, loadBalanceWeight: weight } : p))
    );
  };

  const pingAdminProvider = async (id: string) => {
    const target = adminProviders.find((p) => p.id === id);
    addToast(
      'info',
      'Sample Analytics Mode',
      `Live carrier ping for ${target?.name || 'Provider'} requires Laravel backend connectivity (/api/v1/admin/providers).`
    );
  };

  // Payments
  const resolveAdminPayment = (_id: string, _decision: 'approved' | 'rejected') => {
    addToast(
      'info',
      'Backend Verification Pending',
      'Payment verification will occur through the backend before this transaction is completed.'
    );
  };

  // Referrals
  const updateReferralSettings = (updates: Partial<AdminReferralSettings>) => {
    setReferralSettings((prev) => ({ ...prev, ...updates }));
    addToast('success', 'Commission Settings Saved', 'Affiliate program rules updated.');
  };

  const toggleBonusCampaign = (id: string) => {
    setBonusCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  };

  const addBonusCampaign = (campaign: Omit<AdminBonusCampaign, 'id'>) => {
    setBonusCampaigns((prev) => [{ ...campaign, id: 'camp_' + Date.now() }, ...prev]);
    addToast('success', 'Bonus Campaign Created', `${campaign.name} published.`);
  };

  // Coupons
  const addAdminCoupon = (coupon: Omit<AdminCouponItem, 'id' | 'usedCount'>) => {
    setAdminCoupons((prev) => [{ ...coupon, id: 'acpn_' + Date.now(), usedCount: 0 }, ...prev]);
    addToast('success', 'Coupon Created', `Code ${coupon.code} is now ${coupon.status}.`);
  };

  const updateAdminCoupon = (id: string, updates: Partial<AdminCouponItem>) => {
    setAdminCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    addToast('success', 'Coupon Updated', 'Campaign details saved.');
  };

  const deleteAdminCoupon = (id: string) => {
    setAdminCoupons((prev) => prev.filter((c) => c.id !== id));
    addToast('info', 'Coupon Deleted', 'Promo code removed.');
  };

  // Support Tickets
  const replyToAdminTicket = (ticketId: string, text: string) => {
    setAdminTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'waiting_customer',
              updatedAt: 'Just now',
              messages: [
                ...t.messages,
                {
                  id: 'am_' + Date.now(),
                  sender: 'admin',
                  senderName: adminSession?.admin.name || 'Support Lead',
                  text,
                  timestamp: 'Just now',
                },
              ],
            }
          : t
      )
    );
    addToast('success', 'Reply Dispatched', 'Customer response sent to ticket thread.');
  };

  const addInternalTicketNote = (ticketId: string, text: string) => {
    setAdminTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              internalNotes: [
                ...t.internalNotes,
                {
                  id: 'an_' + Date.now(),
                  author: adminSession?.admin.name || 'Admin Operator',
                  text,
                  timestamp: 'Just now',
                },
              ],
            }
          : t
      )
    );
    addToast('info', 'Internal Note Saved', 'Staff-only note pinned to ticket.');
  };

  const updateAdminTicketStatus = (ticketId: string, status: AdminSupportTicket['status']) => {
    setAdminTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status, updatedAt: 'Just now' } : t))
    );
    addToast('info', 'Ticket Status Updated', `Marked as ${status.replace('_', ' ')}.`);
  };

  // CMS
  const updateCmsConfig = (updates: Partial<AdminCmsConfig>) => {
    setCmsConfig((prev) => ({ ...prev, ...updates }));
    addToast('success', 'CMS Settings Saved', 'Storefront content & SEO configuration updated.');
  };

  const addTestimonial = (item: Omit<AdminTestimonial, 'id'>) => {
    setCmsConfig((prev) => ({
      ...prev,
      testimonials: [{ ...item, id: 'test_' + Date.now() }, ...prev.testimonials],
    }));
    addToast('success', 'Testimonial Added', `Added quote from ${item.author}.`);
  };

  const deleteTestimonial = (id: string) => {
    setCmsConfig((prev) => ({
      ...prev,
      testimonials: prev.testimonials.filter((t) => t.id !== id),
    }));
    addToast('info', 'Testimonial Deleted', 'Removed from CMS.');
  };

  const addBlogPost = (post: Omit<AdminCmsBlogPost, 'id'>) => {
    setCmsConfig((prev) => ({
      ...prev,
      blogPosts: [{ ...post, id: 'ablog_' + Date.now() }, ...prev.blogPosts],
    }));
    addToast('success', 'Blog Article Saved', `"${post.title}" saved as ${post.status}.`);
  };

  const deleteBlogPost = (id: string) => {
    setCmsConfig((prev) => ({
      ...prev,
      blogPosts: prev.blogPosts.filter((b) => b.id !== id),
    }));
    addToast('info', 'Article Deleted', 'Blog post removed from CMS.');
  };

  return (
    <AdminContext.Provider
      value={{
        isAdminMode,
        adminRoute,
        activeSection,
        enterAdminPortal,
        exitAdminPortal,
        navigateAdminRoute,
        setActiveSection,
        adminSession,
        isAdminAuthenticated,
        pendingAdminResetEmail,
        adminLogin,
        adminForgotPassword,
        adminResetPassword,
        adminLogout,
        isLoadingSection,
        sectionError,
        triggerSectionLoading,
        triggerSimulatedError,
        autoFailoverEnabled,
        toggleAutoFailover,
        loadBalancingEnabled,
        toggleLoadBalancing,
        managedUsers,
        updateUserStatus,
        updateUserKyc,
        adjustUserWallet,
        managedNumbers,
        addVirtualNumber,
        bulkUploadNumbers,
        updateVirtualNumber,
        deleteVirtualNumber,
        adminProviders,
        toggleAdminProviderHealth,
        toggleProviderFailover,
        reorderAdminProviderPriority,
        updateProviderWeight,
        pingAdminProvider,
        adminPayments,
        resolveAdminPayment,
        referralSettings,
        updateReferralSettings,
        bonusCampaigns,
        toggleBonusCampaign,
        addBonusCampaign,
        referralLeaderboard,
        adminCoupons,
        addAdminCoupon,
        updateAdminCoupon,
        deleteAdminCoupon,
        adminTickets,
        replyToAdminTicket,
        addInternalTicketNote,
        updateAdminTicketStatus,
        cmsConfig,
        updateCmsConfig,
        addTestimonial,
        deleteTestimonial,
        addBlogPost,
        deleteBlogPost,
        systemLogs,
        appendSystemLog,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
};
