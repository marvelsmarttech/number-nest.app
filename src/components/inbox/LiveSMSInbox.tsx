import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { VirtualNumberOrder } from '../../types';
import {
  Copy,
  Clock,
  RotateCw,
  Trash2,
  PlusCircle,
  Check,
  Inbox,
  Search,
  CheckCircle2,
  FileText,
  Sparkles,
  ChevronDown,
  ChevronUp,
  History,
  ShoppingBag,
} from 'lucide-react';

export const LiveSMSInbox: React.FC = () => {
  const {
    orders,
    countries,
    services,
    releaseNumber,
    completeOrder,
    extendNumberRental,
    deleteSmsMessage,
    copyToClipboard,
    setIsBuyModalOpen,
    setCurrentView,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'waiting' | 'received' | 'active'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [countryFilter, setCountryFilter] = useState('all');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshCountdown, setRefreshCountdown] = useState(5);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedTimelines, setExpandedTimelines] = useState<Record<string, boolean>>({});
  const [now, setNow] = useState(Date.now());

  // Real-time ticking clock + 5s auto-refresh cycle
  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      setRefreshCountdown((prev) => {
        if (prev <= 1) {
          return 5;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [autoRefresh]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setNow(Date.now());
    setRefreshCountdown(5);
    setTimeout(() => {
      setIsRefreshing(false);
      addToast('info', 'Inbox Synced', 'Checked active carrier WebSockets for new incoming SMS.');
    }, 350);
  };

  const handleCopy = (text: string, id: string, toastLabel: string) => {
    copyToClipboard(text, toastLabel);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleTimeline = (orderId: string) => {
    setExpandedTimelines((prev) => ({
      ...prev,
      [orderId]: prev[orderId] === undefined ? false : !prev[orderId],
    }));
  };

  const filteredOrders = orders.filter((order) => {
    const matchesTab =
      activeTab === 'waiting'
        ? order.status === 'active' && order.smsList.length === 0
        : activeTab === 'received'
        ? order.smsList.length > 0
        : activeTab === 'active'
        ? order.status === 'active'
        : true;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      order.phoneNumber.toLowerCase().includes(q) ||
      order.service.name.toLowerCase().includes(q) ||
      order.country.name.toLowerCase().includes(q) ||
      order.orderId.toLowerCase().includes(q) ||
      order.smsList.some(
        (s) =>
          s.text.toLowerCase().includes(q) ||
          s.sender.toLowerCase().includes(q) ||
          (s.otpCode && s.otpCode.toLowerCase().includes(q))
      );
    const matchesService = serviceFilter === 'all' || order.service.id === serviceFilter;
    const matchesCountry = countryFilter === 'all' || order.country.code === countryFilter;
    return matchesTab && matchesSearch && matchesService && matchesCountry;
  });

  const formatRemainingTime = (expiresAt: number) => {
    const diff = Math.max(0, Math.floor((expiresAt - now) / 1000));
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderHighlightedSmsText = (text: string, otpCode: string | null) => {
    if (!otpCode) return text;
    // Also match hyphenated OTP formats like 123-456 if otpCode is 123456
    const spacedOrHyphen = otpCode.length === 6 ? `${otpCode.slice(0, 3)}-${otpCode.slice(3)}` : otpCode;
    const escapedRaw = otpCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const escapedHyphen = spacedOrHyphen.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(${escapedRaw}|${escapedHyphen})`, 'g');
    const parts = text.split(pattern);

    return parts.map((part, idx) => {
      if (part === otpCode || part === spacedOrHyphen) {
        return (
          <mark
            key={idx}
            className="bg-indigo-500/30 text-indigo-200 px-1.5 py-0.5 rounded font-bold border border-indigo-400/40"
          >
            {part}
          </mark>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const getFallbackTimeline = (order: VirtualNumberOrder) => {
    if (order.timeline && order.timeline.length > 0) return order.timeline;
    const events = [
      {
        id: 'fb_1',
        title: 'Virtual Number Allocated',
        detail: `Assigned ${order.phoneNumber} (${order.country.name})`,
        timestamp: new Date(order.createdAt).toLocaleTimeString(),
        type: 'allocated' as const,
      },
      {
        id: 'fb_2',
        title: 'Carrier Route Synced',
        detail: `Connected via ${order.providerId.toUpperCase()}`,
        timestamp: new Date(order.createdAt + 1200).toLocaleTimeString(),
        type: 'carrier' as const,
      },
    ];
    order.smsList.forEach((sms, i) => {
      events.push({
        id: `fb_sms_${i}`,
        title: `SMS Received from ${sms.sender}`,
        detail: sms.otpCode ? `OTP ${sms.otpCode} auto-detected` : 'Message delivered to inbox',
        timestamp: sms.receivedAt,
        type: 'allocated',
      });
    });
    return events;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header & Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
            <span className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></span>
            <span>
              {autoRefresh
                ? `Live SMS Stream Active · Auto-Sync in ${refreshCountdown}s`
                : 'Auto-Refresh Paused'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Live SMS Verification Inbox
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time OTP detection, full SMS copying, rental extensions, and complete verification timelines.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setAutoRefresh((prev) => !prev)}
            className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              autoRefresh
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${autoRefresh ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></span>
            <span>Auto-Refresh: {autoRefresh ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={handleManualRefresh}
            className="py-2 px-3 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors flex items-center gap-1.5"
          >
            <RotateCw className={`w-3.5 h-3.5 text-indigo-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Now</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('orders')}
            className="py-2 px-3 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors flex items-center gap-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-sky-400" />
            <span>Purchased Numbers</span>
          </button>

          <button
            onClick={() => setIsBuyModalOpen(true)}
            className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-sm transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Buy Number</span>
          </button>
        </div>
      </div>

      {/* Filter Segmented Control + Search & Dropdowns */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl text-xs w-fit overflow-x-auto max-w-full">
            <button
              onClick={() => setActiveTab('all')}
              className={`py-1.5 px-3.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                activeTab === 'all'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('active')}
              className={`py-1.5 px-3.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                activeTab === 'active'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Active Rentals ({orders.filter((o) => o.status === 'active').length})
            </button>
            <button
              onClick={() => setActiveTab('waiting')}
              className={`py-1.5 px-3.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                activeTab === 'waiting'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Awaiting SMS ({orders.filter((o) => o.status === 'active' && o.smsList.length === 0).length})
            </button>
            <button
              onClick={() => setActiveTab('received')}
              className={`py-1.5 px-3.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                activeTab === 'received'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              OTP Received ({orders.filter((o) => o.smsList.length > 0).length})
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-2xl">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search phone number, OTP code, SMS text..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Services</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Countries</option>
              {countries.slice(0, 30).map((c) => (
                <option key={c.id} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Inbox className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">No virtual numbers in this view</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Activate a new virtual phone number to receive instant SMS verification codes.
            </p>
          </div>
          <button
            onClick={() => setIsBuyModalOpen(true)}
            className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg"
          >
            Buy Virtual Number
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const isActive = order.status === 'active';
            const isAwaiting = order.smsList.length === 0 && isActive;
            const hasExpired = now > order.expiresAt && isActive;
            const timelineEvents = getFallbackTimeline(order);
            const showTimelineEvents = expandedTimelines[order.id] ?? isActive;

            return (
              <div
                key={order.id}
                className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-lg transition-all"
              >
                {/* Header bar of the number card */}
                <div className="p-5 bg-slate-900/60 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl" title={order.country.name}>
                      {order.country.flag}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xl font-bold font-mono text-white tracking-wide">
                          {order.phoneNumber}
                        </span>
                        <button
                          onClick={() => handleCopy(order.phoneNumber, `phone_${order.id}`, 'Phone Number Copied')}
                          className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
                          title="Copy phone number"
                        >
                          {copiedId === `phone_${order.id}` ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        {order.smsList.length > 0 && (
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                            {order.smsList.length} SMS
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 flex-wrap">
                        <span className="text-indigo-400 font-semibold">{order.service.name}</span>
                        <span>·</span>
                        <span>{order.country.name}</span>
                        <span>·</span>
                        <span className="font-mono text-slate-400">{order.orderId}</span>
                        <span>·</span>
                        <span className="font-mono text-slate-300 tabular-nums">${order.price.toFixed(2)}</span>
                        <span>·</span>
                        <span className="font-mono text-[11px] px-1.5 py-0.2 bg-slate-800 text-slate-300 rounded border border-slate-700">
                          Route: {order.providerId ? order.providerId.toUpperCase() : '5SIM'}
                        </span>
                        {order.failoverAttempted && (
                          <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/60 px-1.5 py-0.2 rounded border border-amber-900/60">
                            ⚡ Auto-Failover
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Status, Timer & Rental Actions */}
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {order.status === 'released' || order.status === 'cancelled' ? (
                      <span className="text-xs text-slate-400 font-medium px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800">
                        Released & Archived
                      </span>
                    ) : order.status === 'expired' || hasExpired ? (
                      <span className="text-xs font-medium text-amber-400 px-2.5 py-1 rounded-lg bg-amber-950/30 border border-amber-900/50">
                        Rental Expired
                      </span>
                    ) : order.status === 'received' ? (
                      <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/30 border border-emerald-900/40">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verification Completed
                      </span>
                    ) : (
                      <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 py-1.5 px-3 rounded-lg text-xs font-mono tabular-nums text-slate-200">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Expires in {formatRemainingTime(order.expiresAt)}</span>
                      </div>
                    )}

                    {/* Extend Rental */}
                    {isActive && (
                      <button
                        onClick={() => extendNumberRental(order.id)}
                        className="py-1.5 px-2.5 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg border border-slate-800 transition-colors"
                        title="Extend rental by +15 minutes"
                      >
                        +15m Extend
                      </button>
                    )}

                    {/* Mark Complete (if active & SMS received) */}
                    {isActive && order.smsList.length > 0 && (
                      <button
                        onClick={() => completeOrder(order.id)}
                        className="py-1.5 px-2.5 text-xs text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 rounded-lg border border-emerald-900/40 transition-colors flex items-center gap-1"
                        title="Finalize verification & move to completed orders"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Finish</span>
                      </button>
                    )}

                    {/* Release Number (with 100% refund if no SMS) */}
                    {isActive && (
                      <button
                        onClick={() => releaseNumber(order.id)}
                        className="py-1.5 px-2.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 rounded-lg border border-rose-900/40 transition-colors flex items-center gap-1"
                        title={order.smsList.length === 0 ? 'Release and get 100% refund' : 'Release number'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{order.smsList.length === 0 ? 'Cancel & Refund' : 'Release'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Visual 5-Step SMS Lifecycle Progress */}
                <div className="px-6 pt-4 pb-3 border-b border-slate-800/60 bg-slate-950/30">
                  <div className="grid grid-cols-5 gap-2 text-[10px] font-mono">
                    {[
                      { label: '1. Allocated', done: true },
                      { label: '2. Carrier Sync', done: true },
                      { label: '3. Listening', done: order.smsList.length > 0 || !isAwaiting, active: isAwaiting && !hasExpired },
                      { label: '4. OTP Detected', done: order.smsList.length > 0 },
                      {
                        label:
                          order.status === 'released' || order.status === 'cancelled'
                            ? '5. Released'
                            : order.status === 'expired' || hasExpired
                            ? '5. Expired'
                            : '5. Completed',
                        done: order.status === 'released' || order.status === 'cancelled' || order.status === 'received' || order.status === 'expired' || hasExpired,
                      },
                    ].map((step, i) => (
                      <div key={i} className="space-y-1.5">
                        <div
                          className={`h-1 rounded-full transition-colors ${
                            step.done
                              ? 'bg-emerald-500'
                              : step.active
                              ? 'bg-indigo-500 animate-pulse'
                              : 'bg-slate-800'
                          }`}
                        />
                        <div className={step.done ? 'text-emerald-400 font-semibold' : step.active ? 'text-indigo-300' : 'text-slate-500'}>
                          {step.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Body: SMS Messages & Chronological Timeline */}
                <div className="p-6 space-y-5">
                  {order.smsList.length === 0 ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-950/60 border border-dashed border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${isAwaiting && !hasExpired ? 'bg-indigo-500 animate-ping' : 'bg-slate-600'}`}></div>
                        <div>
                          <p className="text-xs font-semibold text-slate-200">
                            {isAwaiting && !hasExpired
                              ? `Waiting for incoming SMS from ${order.service.name}...`
                              : 'No SMS messages stored for this rental.'}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Enter <strong className="text-white font-mono">{order.phoneNumber}</strong> into the {order.service.name} verification screen.
                          </p>
                        </div>
                      </div>

                      <div className="text-xs text-slate-400">
                        No SMS received? Cancel anytime for a <strong className="text-emerald-400">100% instant refund</strong>.
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {order.smsList.map((sms) => (
                        <div
                          key={sms.id}
                          className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white px-2 py-0.5 bg-slate-800 rounded">
                                {sms.sender}
                              </span>
                              <span className="text-xs text-slate-400 font-mono">{sms.receivedAt}</span>
                              {sms.otpCode && (
                                <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded inline-flex items-center gap-1">
                                  <Sparkles className="w-3 h-3" /> OTP Detected
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopy(sms.text, `full_${sms.id}`, 'Entire SMS Copied')}
                                className="py-1 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white transition-colors inline-flex items-center gap-1.5"
                                title="Copy entire SMS message"
                              >
                                {copiedId === `full_${sms.id}` ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span className="text-emerald-400">SMS Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <FileText className="w-3 h-3 text-slate-400" />
                                    <span>Copy Entire SMS</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteSmsMessage(order.id, sms.id)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 border border-transparent hover:border-rose-900/40 transition-colors"
                                title="Delete SMS"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <p className="text-sm text-slate-200 font-mono leading-relaxed bg-slate-900/60 p-3.5 rounded-lg border border-slate-800/80">
                            {renderHighlightedSmsText(sms.text, sms.otpCode)}
                          </p>

                          {/* Large OTP Highlight Callout */}
                          {sms.otpCode && (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-gradient-to-r from-indigo-950/40 to-slate-900 border border-indigo-500/30 rounded-xl">
                              <div className="flex items-center gap-3">
                                <span className="text-xs font-medium text-indigo-300">
                                  Detected Verification Code:
                                </span>
                                <span className="text-2xl font-black font-mono tracking-widest text-white tabular-nums bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                                  {sms.otpCode}
                                </span>
                              </div>

                              <button
                                onClick={() => handleCopy(sms.otpCode!, `otp_${sms.id}`, 'OTP Code Copied')}
                                className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-2"
                              >
                                {copiedId === `otp_${sms.id}` ? (
                                  <>
                                    <Check className="w-4 h-4 text-emerald-300" />
                                    <span>Copied OTP!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4" />
                                    <span>Copy OTP</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Chronological SMS & Rental Timeline */}
                  <div className="border-t border-slate-800/70 pt-3">
                    <button
                      type="button"
                      onClick={() => toggleTimeline(order.id)}
                      className="flex items-center justify-between w-full text-left text-xs font-semibold text-slate-300 hover:text-white py-1"
                    >
                      <span className="inline-flex items-center gap-2">
                        <History className="w-3.5 h-3.5 text-indigo-400" />
                        <span>SMS & Rental Timeline ({timelineEvents.length} events)</span>
                      </span>
                      {showTimelineEvents ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </button>

                    {showTimelineEvents && (
                      <div className="mt-3 pl-3 border-l border-slate-800 space-y-2.5">
                        {timelineEvents.map((ev) => (
                          <div key={ev.id} className="relative pl-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                            <span
                              className={`absolute -left-[5px] top-1.5 w-2 h-2 rounded-full ${
                                ev.type === 'sms'
                                  ? 'bg-emerald-400'
                                  : ev.type === 'extended'
                                  ? 'bg-sky-400'
                                  : ev.type === 'expired'
                                  ? 'bg-amber-400'
                                  : ev.type === 'released'
                                  ? 'bg-rose-400'
                                  : 'bg-indigo-400'
                              }`}
                            />
                            <div>
                              <span className="font-semibold text-slate-200">{ev.title}</span>
                              <span className="text-slate-400 ml-2">{ev.detail}</span>
                            </div>
                            <span className="text-[11px] font-mono text-slate-500 shrink-0">{ev.timestamp}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
