import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Download,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  FileText,
  Printer,
  X,
  Copy,
  Eye,
  PlusCircle,
  Trash2,
  History,
  Server,
} from 'lucide-react';
import { VirtualNumberOrder } from '../../types';

export const OrdersView: React.FC = () => {
  const {
    orders,
    countries,
    releaseNumber,
    completeOrder,
    extendNumberRental,
    deleteSmsMessage,
    setCurrentView,
    setIsBuyModalOpen,
    copyToClipboard,
    addToast,
    user,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'expired' | 'completed' | 'cancelled'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountryFilter, setSelectedCountryFilter] = useState('all');
  const [selectedOrderForDetails, setSelectedOrderForDetails] = useState<VirtualNumberOrder | null>(null);
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<VirtualNumberOrder | null>(null);
  const [now, setNow] = useState(Date.now());

  // Real-time countdown clock for Purchased Numbers Remaining Time
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Keep open Order Details modal synchronized with live order updates (SMS, extend, release)
  const liveSelectedOrder = selectedOrderForDetails
    ? orders.find((o) => o.id === selectedOrderForDetails.id) || selectedOrderForDetails
    : null;

  const isOrderExpired = (order: VirtualNumberOrder) =>
    order.status === 'expired' || (order.status === 'active' && now > order.expiresAt);

  const filteredOrders = orders.filter((order) => {
    const expiredNow = isOrderExpired(order);
    const matchesTab =
      activeTab === 'all'
        ? true
        : activeTab === 'active'
        ? order.status === 'active' && !expiredNow
        : activeTab === 'expired'
        ? expiredNow
        : activeTab === 'completed'
        ? order.status === 'received'
        : order.status === 'cancelled' || order.status === 'released';
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      order.orderId.toLowerCase().includes(q) ||
      order.phoneNumber.toLowerCase().includes(q) ||
      order.service.name.toLowerCase().includes(q) ||
      order.country.name.toLowerCase().includes(q);
    const matchesCountry = selectedCountryFilter === 'all' || order.country.code === selectedCountryFilter;
    return matchesTab && matchesSearch && matchesCountry;
  });

  const formatRemainingTime = (order: VirtualNumberOrder) => {
    if (order.status === 'received') return 'Completed';
    if (order.status === 'cancelled' || order.status === 'released') return 'Released';
    if (order.status === 'expired' || now > order.expiresAt) {
      const elapsedHrs = Math.max(1, Math.floor((now - order.expiresAt) / (1000 * 60 * 60)));
      return elapsedHrs >= 1 ? `Expired ${elapsedHrs}h ago` : 'Expired';
    }
    const diff = Math.max(0, Math.floor((order.expiresAt - now) / 1000));
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getRemainingProgressPercent = (order: VirtualNumberOrder) => {
    if (order.status !== 'active' || now > order.expiresAt) return 0;
    const totalWindow = Math.max(1, order.expiresAt - order.createdAt);
    const remaining = Math.max(0, order.expiresAt - now);
    return Math.min(100, Math.round((remaining / totalWindow) * 100));
  };

  const getRentalStatusBadge = (order: VirtualNumberOrder) => {
    if (isOrderExpired(order)) {
      return (
        <span className="text-amber-400 font-medium inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          Expired {order.smsList.length === 0 ? '· Auto-Refunded' : ''}
        </span>
      );
    }
    switch (order.status) {
      case 'active':
        return (
          <span className="text-emerald-400 font-medium inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            {order.smsList.length > 0 ? 'Active · OTP Ready' : 'Active · Awaiting SMS'}
          </span>
        );
      case 'received':
        return (
          <span className="text-indigo-400 font-medium inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Completed
          </span>
        );
      case 'released':
      case 'cancelled':
        return (
          <span className="text-rose-400 font-medium inline-flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            {order.status === 'released' && order.smsList.length === 0
              ? 'Released (Refunded)'
              : order.status === 'released'
              ? 'Released'
              : 'Cancelled'}
          </span>
        );
      default:
        return (
          <span className="text-slate-400 font-medium inline-flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            {order.status}
          </span>
        );
    }
  };

  const handlePrintInvoice = () => {
    window.print();
    addToast('success', 'Invoice Printed', 'Receipt generated for your accounting archive.');
  };

  const handleDownloadInvoiceJson = (order: VirtualNumberOrder) => {
    const payload = {
      invoiceNumber: order.orderId,
      issuedAt: new Date(order.createdAt).toISOString(),
      billedTo: { name: user.name, email: user.email, country: user.country },
      lineItem: {
        service: order.service.name,
        phoneNumber: order.phoneNumber,
        country: order.country.name,
        route: order.providerId,
        amountUsd: order.price,
      },
      status: order.status,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.orderId}_invoice.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('success', 'Invoice Downloaded', `Saved ${order.orderId}_invoice.json`);
  };

  const activeCount = orders.filter((o) => o.status === 'active' && !isOrderExpired(o)).length;
  const expiredCount = orders.filter((o) => isOrderExpired(o)).length;
  const completedCount = orders.filter((o) => o.status === 'received').length;
  const cancelledCount = orders.filter((o) => o.status === 'cancelled' || o.status === 'released').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Purchased Numbers & Order Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Monitor active numbers, expired rentals, real-time remaining time, detailed order telemetry, and tax invoices.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setCurrentView('inbox')}
            className="py-2 px-3.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors flex items-center gap-2"
          >
            <span>Live SMS Inbox</span>
            <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
          </button>

          <button
            onClick={() => setIsBuyModalOpen(true)}
            className="py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Buy Number</span>
          </button>
        </div>
      </div>

      {/* Stats Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Active Numbers</p>
          <p className="text-xl font-bold text-emerald-400 font-mono mt-1 tabular-nums">{activeCount}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Expired Numbers</p>
          <p className="text-xl font-bold text-amber-400 font-mono mt-1 tabular-nums">{expiredCount}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Completed Verifications</p>
          <p className="text-xl font-bold text-indigo-400 font-mono mt-1 tabular-nums">{completedCount}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Total Purchased</p>
          <p className="text-xl font-bold text-white font-mono mt-1 tabular-nums">{orders.length}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Segmented Status Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs no-scrollbar">
            {[
              { id: 'all' as const, label: `All (${orders.length})` },
              { id: 'active' as const, label: `Active Numbers (${activeCount})` },
              { id: 'expired' as const, label: `Expired Numbers (${expiredCount})` },
              { id: 'completed' as const, label: `Completed (${completedCount})` },
              { id: 'cancelled' as const, label: `Cancelled / Released (${cancelledCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-1.5 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input & Country Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <select
              value={selectedCountryFilter}
              onChange={(e) => setSelectedCountryFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Countries</option>
              {countries.slice(0, 30).map((c) => (
                <option key={c.id} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>

            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, phone, service..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Purchased Numbers & Orders Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800 font-mono">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Service & Country</th>
                <th className="py-3 px-4">Assigned Number</th>
                <th className="py-3 px-4">Rental Status</th>
                <th className="py-3 px-4">Remaining Time</th>
                <th className="py-3 px-4">OTP Code</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4 text-right">Details & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No purchased numbers matching your criteria found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const latestSMS = ord.smsList[0];
                  const activeAndRunning = ord.status === 'active' && !isOrderExpired(ord);
                  const pct = getRemainingProgressPercent(ord);
                  const remainingSecs = Math.max(0, Math.floor((ord.expiresAt - now) / 1000));
                  const isLowTime = activeAndRunning && remainingSecs < 300;

                  return (
                    <tr
                      key={ord.id}
                      onClick={() => setSelectedOrderForDetails(ord)}
                      className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono text-slate-300 font-semibold">
                        <div>{ord.orderId}</div>
                        <div className="text-[10px] text-slate-500 uppercase">{ord.providerId.replace('_', '-')}</div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{ord.country.flag}</span>
                          <div>
                            <span className="font-semibold text-white">{ord.service.name}</span>
                            <p className="text-[11px] text-slate-400">{ord.country.name}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1.5 font-mono text-slate-200">
                          <span>{ord.phoneNumber}</span>
                          <button
                            onClick={() => copyToClipboard(ord.phoneNumber, 'Phone copied')}
                            className="text-slate-500 hover:text-slate-300 p-0.5"
                            title="Copy number"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4">{getRentalStatusBadge(ord)}</td>

                      <td className="py-3 px-4">
                        {activeAndRunning ? (
                          <div className="space-y-1 min-w-[92px]">
                            <div
                              className={`font-mono font-semibold tabular-nums flex items-center gap-1 ${
                                isLowTime ? 'text-amber-400' : 'text-emerald-400'
                              }`}
                            >
                              <Clock className="w-3 h-3" />
                              <span>{formatRemainingTime(ord)}</span>
                            </div>
                            <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isLowTime ? 'bg-amber-400' : 'bg-emerald-500'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="font-mono text-[11px] text-slate-400">
                            {formatRemainingTime(ord)}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        {latestSMS && latestSMS.otpCode ? (
                          <div className="inline-flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded text-indigo-400 font-mono font-bold">
                            <span>{latestSMS.otpCode}</span>
                            <button
                              onClick={() => copyToClipboard(latestSMS.otpCode!, 'OTP copied')}
                              className="text-indigo-400 hover:text-indigo-200"
                              title="Copy OTP"
                            >
                              <Copy className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-500 text-[11px] font-mono">--</span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono font-semibold text-white tabular-nums">
                        ${ord.price.toFixed(2)}
                      </td>

                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedOrderForDetails(ord)}
                            className="px-2 py-1 rounded-lg text-[11px] font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors inline-flex items-center gap-1"
                            title="View Order Details"
                          >
                            <Eye className="w-3 h-3 text-indigo-400" />
                            <span>Details</span>
                          </button>

                          <button
                            onClick={() => setSelectedOrderForInvoice(ord)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                            title="View / Download Invoice"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>

                          {activeAndRunning && (
                            <>
                              <button
                                onClick={() => extendNumberRental(ord.id)}
                                className="px-2 py-1 rounded-md text-[11px] font-medium text-indigo-300 bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-800 transition-colors"
                                title="Extend rental +15m"
                              >
                                +15m
                              </button>
                              <button
                                onClick={() => releaseNumber(ord.id)}
                                className="px-2 py-1 rounded-md text-[11px] font-medium text-red-400 bg-red-950/40 hover:bg-red-900/60 border border-red-800/40 transition-colors"
                                title="Release & refund"
                              >
                                Release
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Comprehensive Order Details Modal */}
      {liveSelectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{liveSelectedOrder.country.flag}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white">Order Details</h3>
                    <span className="font-mono text-xs text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
                      {liveSelectedOrder.orderId}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {liveSelectedOrder.service.name} · {liveSelectedOrder.country.name} ({liveSelectedOrder.country.dialCode})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrderForDetails(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-5 text-xs">
              {/* Phone Number & Remaining Time Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
                  <span className="text-[11px] text-slate-400">Assigned Virtual Number</span>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-mono font-bold text-white">{liveSelectedOrder.phoneNumber}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(liveSelectedOrder.phoneNumber, 'Phone Number Copied')}
                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
                      title="Copy number"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Ref: {liveSelectedOrder.externalId || liveSelectedOrder.orderId}
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
                  <span className="text-[11px] text-slate-400">Rental Status & Remaining Time</span>
                  <div>{getRentalStatusBadge(liveSelectedOrder)}</div>
                  <div className="text-sm font-mono font-bold text-white tabular-nums pt-0.5">
                    {formatRemainingTime(liveSelectedOrder)}
                  </div>
                </div>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Amount Paid</span>
                  <div className="text-sm font-mono font-bold text-indigo-400 mt-1 tabular-nums">
                    ${liveSelectedOrder.price.toFixed(2)}
                  </div>
                </div>
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Carrier Route</span>
                  <div className="text-xs font-mono font-semibold text-white mt-1 flex items-center gap-1 uppercase">
                    <Server className="w-3 h-3 text-emerald-400" />
                    {liveSelectedOrder.providerId.replace('_', '-')}
                  </div>
                </div>
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Purchased At</span>
                  <div className="text-xs font-mono text-slate-200 mt-1">
                    {new Date(liveSelectedOrder.createdAt).toLocaleTimeString()}
                  </div>
                </div>
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Expires At</span>
                  <div className="text-xs font-mono text-slate-200 mt-1">
                    {new Date(liveSelectedOrder.expiresAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>

              {/* SMS Messages Section */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-white text-xs">
                    Received SMS Messages ({liveSelectedOrder.smsList.length})
                  </h4>
                  {liveSelectedOrder.status === 'active' && !isOrderExpired(liveSelectedOrder) && (
                    <span className="text-[11px] font-medium text-indigo-400 inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                      Waiting for incoming SMS...
                    </span>
                  )}
                </div>

                {liveSelectedOrder.smsList.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-950 border border-dashed border-slate-800 text-slate-400 text-center">
                    {liveSelectedOrder.status === 'active' && !isOrderExpired(liveSelectedOrder)
                      ? 'Waiting for incoming SMS... Messages will appear here automatically via live backend sync.'
                      : 'No SMS received for this order yet.'}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {liveSelectedOrder.smsList.map((sms) => (
                      <div key={sms.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white bg-slate-800 px-2 py-0.5 rounded">{sms.sender}</span>
                            <span className="font-mono text-slate-500">{sms.receivedAt}</span>
                            {sms.otpCode && (
                              <span className="font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
                                OTP: {sms.otpCode}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {sms.otpCode && (
                              <button
                                type="button"
                                onClick={() => copyToClipboard(sms.otpCode!, 'OTP Copied')}
                                className="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold"
                              >
                                Copy OTP
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => copyToClipboard(sms.text, 'Entire SMS Copied')}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px]"
                            >
                              Copy SMS
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSmsMessage(liveSelectedOrder.id, sms.id)}
                              className="p-1 text-slate-500 hover:text-rose-400"
                              title="Delete SMS"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="font-mono text-slate-300 leading-relaxed">{sms.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Order Timeline */}
              {liveSelectedOrder.timeline && liveSelectedOrder.timeline.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="font-semibold text-white text-xs flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-indigo-400" />
                    Order & SMS Timeline
                  </h4>
                  <div className="pl-3 border-l border-slate-800 space-y-2">
                    {liveSelectedOrder.timeline.map((ev) => (
                      <div key={ev.id} className="relative pl-4 flex items-center justify-between gap-2">
                        <span className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-indigo-400" />
                        <div>
                          <span className="font-semibold text-slate-200">{ev.title}</span>
                          <span className="text-slate-400 ml-2">{ev.detail}</span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">{ev.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Controls */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrderForDetails(null);
                    setCurrentView('inbox');
                  }}
                  className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                >
                  <span>Open in Live SMS Inbox</span>
                  <ExternalLink className="w-3 h-3 text-indigo-400" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrderForInvoice(liveSelectedOrder);
                    setSelectedOrderForDetails(null);
                  }}
                  className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Invoice</span>
                </button>
              </div>

              {liveSelectedOrder.status === 'active' && !isOrderExpired(liveSelectedOrder) && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => extendNumberRental(liveSelectedOrder.id)}
                    className="py-2 px-3 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200"
                  >
                    +15m Extend
                  </button>
                  {liveSelectedOrder.smsList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => completeOrder(liveSelectedOrder.id)}
                      className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
                    >
                      Complete Order
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => releaseNumber(liveSelectedOrder.id)}
                    className="py-2 px-3 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-900/50 text-xs font-semibold text-rose-300"
                  >
                    {liveSelectedOrder.smsList.length === 0 ? 'Cancel & Refund' : 'Release'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {selectedOrderForInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
            <button
              onClick={() => setSelectedOrderForInvoice(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                  N
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">NumberNest Global Telecom</h3>
                  <p className="text-[10px] text-slate-500 font-mono">VAT ID: EU382910482</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-slate-400">INVOICE</span>
                <p className="text-xs font-bold text-white font-mono">{selectedOrderForInvoice.orderId}</p>
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-500">Billed To:</p>
                <p className="font-semibold text-white mt-0.5">{user.name}</p>
                <p className="text-slate-400 font-mono">{user.email}</p>
                <p className="text-slate-500">{user.country}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-500">Date Issued:</p>
                <p className="font-semibold text-white mt-0.5">
                  {new Date(selectedOrderForInvoice.createdAt).toLocaleDateString()}
                </p>
                <p className="text-slate-500 mt-1">Payment Method:</p>
                <p className="text-slate-300">NumberNest Prepaid Wallet</p>
              </div>
            </div>

            {/* Line Items */}
            <div className="border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-950 text-slate-400 text-[10px] uppercase font-mono">
                  <tr>
                    <th className="py-2 px-3 text-left">Description</th>
                    <th className="py-2 px-3 text-center">Route</th>
                    <th className="py-2 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-200">
                  <tr>
                    <td className="py-3 px-3">
                      <span className="font-semibold text-white">
                        {selectedOrderForInvoice.service.name} SMS Verification
                      </span>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {selectedOrderForInvoice.phoneNumber} ({selectedOrderForInvoice.country.name})
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center uppercase font-mono text-[11px] text-slate-400">
                      {selectedOrderForInvoice.providerId}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-white">
                      ${selectedOrderForInvoice.price.toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Total */}
            <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs">
              <span className="text-slate-400">Total Paid (USD):</span>
              <span className="text-base font-bold text-emerald-400 font-mono tabular-nums">
                ${selectedOrderForInvoice.price.toFixed(2)}
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleDownloadInvoiceJson(selectedOrderForInvoice)}
                className="py-2 px-4 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5 text-indigo-400" />
                <span>Download Invoice JSON</span>
              </button>
              <button
                type="button"
                onClick={handlePrintInvoice}
                className="py-2 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-2"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
