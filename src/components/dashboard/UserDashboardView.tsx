import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MONTHLY_SPENDING_DATA } from '../../data/mockData';
import {
  Wallet,
  Inbox,
  ShoppingBag,
  Bell,
  TrendingUp,
  Globe,
  Star,
  Plus,
  ArrowUpRight,
  Copy,
  CheckCircle2,
  Clock,
  Trash2,
  Check,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';

export const UserDashboardView: React.FC = () => {
  const {
    user,
    orders,
    transactions,
    notifications,
    unreadNotificationCount,
    countries,
    services,
    pinnedCountries,
    togglePinCountry,
    pinnedFavorites,
    togglePinFavorite,
    setSelectedCountry,
    setSelectedService,
    setIsBuyModalOpen,
    setIsWalletModalOpen,
    setIsNotificationOpen,
    setCurrentView,
    releaseNumber,
    extendNumberRental,
    markNotificationRead,
    deleteNotification,
    copyToClipboard,
  } = useApp();

  const [now, setNow] = useState(Date.now());
  const [showAddFavCountry, setShowAddFavCountry] = useState(false);
  const [showAddFavService, setShowAddFavService] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (expiresAt: number) => {
    const diff = Math.max(0, Math.floor((expiresAt - now) / 1000));
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Active Numbers
  const activeNumbers = orders.filter((o) => o.status === 'active');

  // Recent SMS extracted across orders
  const recentSmsItems = orders
    .flatMap((ord) =>
      ord.smsList.map((sms) => ({
        ...sms,
        orderId: ord.orderId,
        phoneNumber: ord.phoneNumber,
        countryFlag: ord.country.flag,
        serviceName: ord.service.name,
      }))
    )
    .slice(0, 5);

  // Recent Orders
  const recentOrders = orders.slice(0, 5);

  // Spending Statistics
  const totalSpent = transactions
    .filter((t) => t.type === 'purchase')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalDeposited = transactions
    .filter((t) => t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalRefunded = transactions
    .filter((t) => t.type === 'refund')
    .reduce((sum, t) => sum + t.amount, 0);

  const completedOrdersCount = orders.filter((o) => o.status === 'received').length;
  const avgOtpCost = completedOrdersCount > 0 ? totalSpent / completedOrdersCount : 1.12;

  const monthlyTotalSpend = MONTHLY_SPENDING_DATA.reduce((sum, m) => sum + m.spend, 0) + totalSpent;
  const maxMonthlyVal = Math.max(...MONTHLY_SPENDING_DATA.map((m) => Math.max(m.deposits, m.spend)), 100);

  // Favorites
  const favoriteCountriesList = countries.filter((c) => pinnedCountries.includes(c.code));
  const availableCountriesToPin = countries.filter((c) => !pinnedCountries.includes(c.code));

  const favoriteServicesList = services.filter((s) => pinnedFavorites.includes(s.id));
  const availableServicesToPin = services.filter((s) => !pinnedFavorites.includes(s.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-400 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>User Dashboard Overview</span>
            <span className="text-slate-600">·</span>
            <span className="font-mono text-slate-400">@{user.username}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Welcome back, {user.name.split(' ')[0]}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Monitor your wallet balance, active virtual numbers, incoming OTP codes, spending trends, and favorite routes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsWalletModalOpen(true)}
            className="py-2 px-3.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-emerald-400 transition-colors flex items-center gap-1.5"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Deposit Funds</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('inbox')}
            className="py-2 px-3.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors flex items-center gap-1.5"
          >
            <Inbox className="w-3.5 h-3.5 text-indigo-400" />
            <span>Live SMS Inbox</span>
          </button>

          <button
            type="button"
            onClick={() => setIsBuyModalOpen(true)}
            className="py-2 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-1.5 shadow-sm shadow-indigo-600/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Buy Number</span>
          </button>
        </div>
      </div>

      {/* 4 Top KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Wallet Balance */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950/30 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Wallet Balance</span>
            <Wallet className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-white tabular-nums">
              ${user.walletBalance.toFixed(2)}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px]">
              <span className="text-slate-400">
                Referral: <span className="text-emerald-400 font-mono">${user.referralEarnings.toFixed(2)}</span>
              </span>
              <button
                type="button"
                onClick={() => setCurrentView('wallet')}
                className="text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1"
              >
                Wallet <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Numbers */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active Numbers</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
              {activeNumbers.length}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px]">
              <span className="text-slate-400">
                {orders.length} total allocations
              </span>
              <button
                type="button"
                onClick={() => setCurrentView('inbox')}
                className="text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1"
              >
                Inbox <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Recent SMS */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Recent SMS Codes</span>
            <Inbox className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-white tabular-nums">
              {recentSmsItems.length}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px]">
              <span className="text-slate-400 truncate">
                Latest: <span className="font-mono text-indigo-300">{recentSmsItems[0]?.otpCode || 'None yet'}</span>
              </span>
              {recentSmsItems[0]?.otpCode && (
                <button
                  type="button"
                  onClick={() => copyToClipboard(recentSmsItems[0].otpCode!, 'Latest OTP Copied')}
                  className="text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Spending Statistics */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">6-Month OTP Spend</span>
            <TrendingUp className="w-4 h-4 text-sky-400" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-white tabular-nums">
              ${monthlyTotalSpend.toFixed(2)}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px]">
              <span className="text-slate-400">
                Avg/OTP: <span className="font-mono text-slate-200">${avgOtpCost.toFixed(2)}</span>
              </span>
              <span className="text-emerald-400 font-mono">
                +${totalRefunded.toFixed(2)} refunded
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Numbers & Recent SMS Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Numbers */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Active Numbers</h2>
              <p className="text-xs text-slate-400">Currently rented lines listening for carrier OTP delivery</p>
            </div>
            <button
              type="button"
              onClick={() => setIsBuyModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors"
            >
              + New Number
            </button>
          </div>

          {activeNumbers.length === 0 ? (
            <div className="p-8 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center space-y-3">
              <p className="text-xs text-slate-400">No active virtual numbers waiting for SMS right now.</p>
              <button
                type="button"
                onClick={() => setIsBuyModalOpen(true)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                Activate Instant Number
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {activeNumbers.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl">{ord.country.flag}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sm text-white truncate">
                            {ord.phoneNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(ord.phoneNumber, 'Phone Number Copied')}
                            className="text-slate-500 hover:text-white"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          <span className="text-indigo-400 font-medium">{ord.service.name}</span> · {ord.country.name} ·{' '}
                          <span className="font-mono">{ord.orderId}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg shrink-0 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatCountdown(ord.expiresAt)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                      Waiting for incoming SMS...
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => extendNumberRental(ord.id)}
                        className="px-2.5 py-1 rounded-lg text-[11px] text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800"
                      >
                        +15m
                      </button>
                      <button
                        type="button"
                        onClick={() => releaseNumber(ord.id)}
                        className="px-2.5 py-1 rounded-lg text-[11px] text-rose-400 bg-rose-950/30 hover:bg-rose-900/50 border border-rose-900/40"
                      >
                        Cancel & Refund
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent SMS Feed */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Recent SMS Messages</h2>
              <p className="text-xs text-slate-400">Latest extracted OTP verification codes</p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentView('inbox')}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
            >
              Full Inbox <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentSmsItems.length === 0 ? (
            <div className="p-8 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center text-xs text-slate-500">
              No SMS verification codes received yet.
            </div>
          ) : (
            <div className="space-y-3">
              {recentSmsItems.map((sms) => (
                <div
                  key={sms.id}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span>{sms.countryFlag}</span>
                      <span className="font-bold text-white">{sms.sender}</span>
                      <span className="text-slate-500 font-mono">{sms.phoneNumber}</span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">{sms.receivedAt}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{sms.text}</p>
                  {sms.otpCode && (
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-400">
                        Order: <span className="font-mono text-slate-300">{sms.orderId}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(sms.otpCode!, 'OTP Copied')}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 font-mono text-xs font-bold"
                      >
                        <span>{sms.otpCode}</span>
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Spending Statistics & Monthly Spending Graph */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white">Spending Statistics & Monthly Cashflow</h2>
            <p className="text-xs text-slate-400">
              6-month comparison of wallet deposits vs virtual number spend and automatic refunds
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span> Deposits (${totalDeposited.toFixed(2)} recent)
            </span>
            <span className="flex items-center gap-1.5 text-indigo-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500"></span> OTP Spend
            </span>
            <span className="flex items-center gap-1.5 text-sky-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-500"></span> Refunds
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8">
            <svg viewBox="0 0 600 170" className="w-full h-44 overflow-visible">
              {MONTHLY_SPENDING_DATA.map((item, idx) => {
                const x = idx * 96 + 22;
                const depH = Math.max(8, (item.deposits / maxMonthlyVal) * 125);
                const spendH = Math.max(8, (item.spend / maxMonthlyVal) * 125);
                const refH = Math.max(4, (item.refunds / maxMonthlyVal) * 125);
                return (
                  <g key={item.month}>
                    <rect x={x} y={135 - depH} width="18" height={depH} rx="4" fill="#10b981" fillOpacity="0.85" />
                    <rect x={x + 21} y={135 - spendH} width="18" height={spendH} rx="4" fill="#6366f1" fillOpacity="0.9" />
                    <rect x={x + 42} y={135 - refH} width="10" height={refH} rx="3" fill="#38bdf8" fillOpacity="0.85" />
                    <text x={x + 25} y="155" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                      {item.month}
                    </text>
                    <text x={x + 25} y="168" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">
                      ${item.spend.toFixed(0)}
                    </text>
                  </g>
                );
              })}
              <line x1="10" y1="135" x2="590" y2="135" stroke="#1e293b" strokeWidth="1" />
            </svg>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[11px] text-slate-400">6-Mo Total Spend</div>
              <div className="text-lg font-bold font-mono text-white tabular-nums mt-1">
                ${monthlyTotalSpend.toFixed(2)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[11px] text-slate-400">Orders Processed</div>
              <div className="text-lg font-bold font-mono text-indigo-400 tabular-nums mt-1">
                {MONTHLY_SPENDING_DATA.reduce((s, m) => s + m.ordersCount, 0) + orders.length}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[11px] text-slate-400">Auto-Refunds Saved</div>
              <div className="text-lg font-bold font-mono text-emerald-400 tabular-nums mt-1">
                ${(MONTHLY_SPENDING_DATA.reduce((s, m) => s + m.refunds, 0) + totalRefunded).toFixed(2)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[11px] text-slate-400">Delivery Success Rate</div>
              <div className="text-lg font-bold font-mono text-sky-400 tabular-nums mt-1">
                99.4%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders & Notifications Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-sky-400" />
              <div>
                <h2 className="text-base font-bold text-white">Recent Orders</h2>
                <p className="text-xs text-slate-400">Latest virtual number purchases and statuses</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCurrentView('orders')}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
            >
              All Order History <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/60 text-[10px] uppercase font-mono text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">Order</th>
                  <th className="py-2.5 px-4">Service</th>
                  <th className="py-2.5 px-4">Number</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-mono text-slate-300">{ord.orderId}</td>
                    <td className="py-3 px-4">
                      <span className="mr-1.5">{ord.country.flag}</span>
                      <span className="font-semibold text-white">{ord.service.name}</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300">{ord.phoneNumber}</td>
                    <td className="py-3 px-4">
                      {ord.status === 'active' && (
                        <span className="text-emerald-400 font-medium inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Active
                        </span>
                      )}
                      {ord.status === 'received' && (
                        <span className="text-indigo-400 font-medium inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                        </span>
                      )}
                      {ord.status === 'expired' && (
                        <span className="text-amber-400 font-medium inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Expired
                        </span>
                      )}
                      {(ord.status === 'cancelled' || ord.status === 'released') && (
                        <span className="text-slate-400 font-medium inline-flex items-center gap-1">
                          <RotateCcw className="w-3.5 h-3.5" /> Cancelled
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-white tabular-nums">
                      ${ord.price.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notifications Preview */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-400" />
              <div>
                <h2 className="text-base font-bold text-white">Notifications</h2>
                <p className="text-xs text-slate-400">{unreadNotificationCount} unread alerts</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsNotificationOpen(true)}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
            >
              Notification Center <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {notifications.slice(0, 5).map((notif) => (
              <div
                key={notif.id}
                className={`p-3 rounded-xl border transition-colors ${
                  notif.read
                    ? 'bg-slate-950/40 border-slate-800/80'
                    : 'bg-slate-950 border-indigo-500/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className={`text-xs font-semibold truncate ${notif.read ? 'text-slate-300' : 'text-white'}`}>
                      {notif.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{notif.message}</p>
                    <span className="text-[10px] font-mono text-slate-500 mt-1 block">{notif.timestamp}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {!notif.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(notif.id)}
                        className="p-1.5 rounded-lg text-indigo-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Mark Read"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteNotification(notif.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-800 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Favorite Countries & Favorite Services */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Favorite Countries */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-400" />
              <div>
                <h2 className="text-base font-bold text-white">Favorite Countries</h2>
                <p className="text-xs text-slate-400">Pinned carrier destinations for 1-click checkout</p>
              </div>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAddFavCountry((prev) => !prev)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
              >
                + Pin Country
              </button>
              {showAddFavCountry && availableCountriesToPin.length > 0 && (
                <div className="absolute right-0 mt-2 w-48 max-h-56 overflow-y-auto bg-slate-950 border border-slate-800 rounded-xl shadow-xl z-20 p-1 text-xs">
                  {availableCountriesToPin.slice(0, 12).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        togglePinCountry(c.code);
                        setShowAddFavCountry(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-slate-200 flex items-center gap-2"
                    >
                      <span>{c.flag}</span>
                      <span className="truncate">{c.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {favoriteCountriesList.map((country) => (
              <div
                key={country.id}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/40 transition-colors flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xl">{country.flag}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{country.name}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      From ${country.basePrice.toFixed(2)} · {country.stockCount.toLocaleString()} left
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePinCountry(country.code)}
                    className="p-1.5 rounded-lg text-amber-400 hover:bg-slate-800"
                    title="Unpin country"
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCountry(country);
                      setIsBuyModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold"
                  >
                    Buy
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Favorite Services */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              <div>
                <h2 className="text-base font-bold text-white">Favorite Services</h2>
                <p className="text-xs text-slate-400">Pinned platforms for instant SMS verification</p>
              </div>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAddFavService((prev) => !prev)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
              >
                + Pin Service
              </button>
              {showAddFavService && availableServicesToPin.length > 0 && (
                <div className="absolute right-0 mt-2 w-48 max-h-56 overflow-y-auto bg-slate-950 border border-slate-800 rounded-xl shadow-xl z-20 p-1 text-xs">
                  {availableServicesToPin.slice(0, 12).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        togglePinFavorite(s.id);
                        setShowAddFavService(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-slate-200 flex items-center justify-between"
                    >
                      <span className="truncate">{s.name}</span>
                      <span className="text-[10px] font-mono text-emerald-400">{s.successRate}%</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {favoriteServicesList.map((service) => (
              <div
                key={service.id}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/40 transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{service.name}</div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {service.category} · <span className="text-emerald-400">{service.successRate}% pass</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePinFavorite(service.id)}
                    className="p-1.5 rounded-lg text-amber-400 hover:bg-slate-800"
                    title="Unpin service"
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedService(service);
                      setIsBuyModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold"
                  >
                    Buy
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
