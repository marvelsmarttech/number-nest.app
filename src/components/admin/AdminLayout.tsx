import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { AdminSectionKey } from '../../types/admin';
import { AdminLoadingSkeleton, AdminErrorState } from './AdminUiStates';
import { AdminOverviewSection } from './sections/AdminOverviewSection';
import { AdminUsersSection } from './sections/AdminUsersSection';
import { AdminNumbersSection } from './sections/AdminNumbersSection';
import { AdminCountriesSection, AdminServicesSection } from './sections/AdminCatalogSection';
import { AdminProvidersSection } from './sections/AdminProvidersSection';
import { AdminPaymentsSection } from './sections/AdminPaymentsSection';
import { AdminReferralsSection } from './sections/AdminReferralsSection';
import { AdminCouponsSection } from './sections/AdminCouponsSection';
import { AdminSupportSection } from './sections/AdminSupportSection';
import { AdminCmsSection } from './sections/AdminCmsSection';
import { AdminReportsSection } from './sections/AdminReportsSection';
import { AdminLogsSection } from './sections/AdminLogsSection';
import {
  LayoutDashboard,
  Users,
  Phone,
  Globe,
  Layers,
  Server,
  CreditCard,
  Coins,
  Ticket,
  Headphones,
  FileText,
  BarChart3,
  Terminal,
  Shield,
  LogOut,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  Menu,
  X,
} from 'lucide-react';

interface NavGroup {
  group: string;
  items: { key: AdminSectionKey; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[];
}

export const AdminLayout: React.FC = () => {
  const {
    activeSection,
    setActiveSection,
    adminSession,
    adminLogout,
    exitAdminPortal,
    isLoadingSection,
    sectionError,
    triggerSectionLoading,
    triggerSimulatedError,
    adminPayments,
    adminTickets,
  } = useAdmin();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const pendingPaymentsCount = adminPayments.filter((p) => p.status === 'pending').length;
  const openTicketsCount = adminTickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length;

  const navGroups: NavGroup[] = [
    {
      group: 'Command Center',
      items: [{ key: 'overview', label: 'Admin Dashboard', icon: LayoutDashboard }],
    },
    {
      group: 'Core Operations',
      items: [
        { key: 'users', label: 'User Management', icon: Users },
        { key: 'numbers', label: 'Number Management', icon: Phone },
        { key: 'countries', label: 'Country Management', icon: Globe },
        { key: 'services', label: 'Service Management', icon: Layers },
        { key: 'providers', label: 'SMS Providers', icon: Server },
      ],
    },
    {
      group: 'Finance & Growth',
      items: [
        {
          key: 'payments',
          label: 'Payment Management',
          icon: CreditCard,
          badge: pendingPaymentsCount > 0 ? String(pendingPaymentsCount) : undefined,
        },
        { key: 'referrals', label: 'Referral Management', icon: Coins },
        { key: 'coupons', label: 'Coupon Management', icon: Ticket },
      ],
    },
    {
      group: 'Support & Content',
      items: [
        {
          key: 'support',
          label: 'Support Center',
          icon: Headphones,
          badge: openTicketsCount > 0 ? String(openTicketsCount) : undefined,
        },
        { key: 'cms', label: 'CMS & SEO', icon: FileText },
      ],
    },
    {
      group: 'Intelligence & Audit',
      items: [
        { key: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
        { key: 'logs', label: 'System Logs', icon: Terminal },
      ],
    },
  ];

  const sectionMeta: Record<AdminSectionKey, { title: string; subtitle: string }> = {
    overview: {
      title: 'Enterprise NOC Overview',
      subtitle: 'Real-time platform revenue, carrier uptime, active inventory & security telemetry.',
    },
    users: {
      title: 'User Management',
      subtitle: 'Inspect customer wallets, KYC verification, transactions, login history, and trusted devices.',
    },
    numbers: {
      title: 'Virtual Number Inventory',
      subtitle: 'Manage active rentals, available pools, bulk CSV uploads, pricing, and carrier assignments.',
    },
    countries: {
      title: 'Country Management',
      subtitle: 'Configure global telecom destinations, flags, base pricing, and storefront availability.',
    },
    services: {
      title: 'Service Management',
      subtitle: 'Control supported target apps, categories, icon keys, and dynamic pricing multipliers.',
    },
    providers: {
      title: 'SMS Provider Orchestration',
      subtitle: 'Monitor 5SIM, SMS-Activate, Tiger SMS, and SMS-Man health, automatic failover, and load weights.',
    },
    payments: {
      title: 'Payment & Settlement Ledger',
      subtitle: 'Review Paystack, Flutterwave, Stripe, and Crypto deposits, withdrawals, manual wires, refunds & disputes.',
    },
    referrals: {
      title: 'Referral & Affiliate Management',
      subtitle: 'Adjust commission tiers, partner bonus campaigns, payout cadence, and top affiliate leaderboard.',
    },
    coupons: {
      title: 'Coupon & Promo Management',
      subtitle: 'Launch promotional discount codes, manage usage quotas, and schedule campaign expirations.',
    },
    support: {
      title: 'Enterprise Support Center',
      subtitle: 'Resolve customer tickets, dispatch official replies, and collaborate via private internal notes.',
    },
    cms: {
      title: 'CMS & Storefront SEO',
      subtitle: 'Edit homepage copy, blog articles, FAQs, testimonials, corporate contact details, and meta tags.',
    },
    reports: {
      title: 'Reports & Financial Analytics',
      subtitle: 'Analyze multi-month revenue, sales velocity, user growth, carrier SLA, and export CSV ledgers.',
    },
    logs: {
      title: 'System & Security Audit Logs',
      subtitle: 'Inspect real-time activity, admin login sessions, blocked threats, and system audit trails.',
    },
  };

  const renderSection = () => {
    if (sectionError) {
      return <AdminErrorState message={sectionError} onRetry={() => triggerSectionLoading()} />;
    }
    if (isLoadingSection) {
      return <AdminLoadingSkeleton />;
    }
    switch (activeSection) {
      case 'overview':
        return <AdminOverviewSection />;
      case 'users':
        return <AdminUsersSection />;
      case 'numbers':
        return <AdminNumbersSection />;
      case 'countries':
        return <AdminCountriesSection />;
      case 'services':
        return <AdminServicesSection />;
      case 'providers':
        return <AdminProvidersSection />;
      case 'payments':
        return <AdminPaymentsSection />;
      case 'referrals':
        return <AdminReferralsSection />;
      case 'coupons':
        return <AdminCouponsSection />;
      case 'support':
        return <AdminSupportSection />;
      case 'cms':
        return <AdminCmsSection />;
      case 'reports':
        return <AdminReportsSection />;
      case 'logs':
        return <AdminLogsSection />;
      default:
        return <AdminOverviewSection />;
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Admin Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-sm">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-bold text-white leading-tight">NumberNest</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400">Enterprise Admin</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((g) => (
          <div key={g.group} className="space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {g.group}
            </div>
            {g.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.key);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                        isActive ? 'bg-indigo-500 text-white' : 'bg-amber-500/15 text-amber-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Admin Operator Footer */}
      <div className="p-3 border-t border-slate-800 space-y-2 shrink-0">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300">
            {adminSession?.admin.avatarInitials || 'MV'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-white truncate">{adminSession?.admin.name || 'Marcus Vance'}</div>
            <div className="text-[10px] text-emerald-400 truncate">
              {adminSession?.admin.role || 'Super Admin'} · Sanctum Guard
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={exitAdminPortal}
            className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 inline-flex items-center justify-center gap-1 transition-colors"
          >
            <ExternalLink className="w-3 h-3" /> Storefront
          </button>
          <button
            type="button"
            onClick={() => void adminLogout()}
            className="px-2.5 py-2 rounded-xl bg-rose-950/30 hover:bg-rose-950/50 border border-rose-500/20 text-[11px] font-semibold text-rose-300 inline-flex items-center justify-center gap-1 transition-colors"
          >
            <LogOut className="w-3 h-3" /> Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-slate-950 border-r border-slate-800 z-30">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-full bg-slate-950 border-r border-slate-800 h-full z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-20 h-16 bg-slate-950/85 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-white truncate">
                  {sectionMeta[activeSection].title}
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-mono text-indigo-400">
                  /admin/dashboard
                </span>
              </div>
              <p className="hidden md:block text-[11px] text-slate-400 truncate">
                {sectionMeta[activeSection].subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => triggerSectionLoading()}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 inline-flex items-center gap-1.5 transition-colors"
              title="Refresh section telemetry"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isLoadingSection ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() =>
                sectionError ? triggerSectionLoading() : triggerSimulatedError()
              }
              className={`px-3 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                sectionError
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-300'
              }`}
              title="Toggle error recovery view"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{sectionError ? 'Recover' : 'Test Error'}</span>
            </button>
          </div>
        </header>

        {/* Active Section Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          <div className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-amber-300">
              Sample Analytics / Placeholder Data (Awaiting Laravel Backend)
            </span>
            <span className="text-[11px] text-slate-400">
              Admin Portal metrics, carrier telemetry, and financial queues display sample data until connected to Laravel 12.
            </span>
          </div>
          {renderSection()}
        </main>
      </div>
    </div>
  );
};
