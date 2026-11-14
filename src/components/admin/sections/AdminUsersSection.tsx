import React, { useState } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import { AdminManagedUser } from '../../../types/admin';
import { AdminEmptyState } from '../AdminUiStates';
import {
  Search,
  Eye,
  ShieldCheck,
  ShieldAlert,
  Ban,
  CheckCircle2,
  Wallet,
  History,
  Smartphone,
  Share2,
  X,
} from 'lucide-react';

export const AdminUsersSection: React.FC = () => {
  const { managedUsers, updateUserStatus, updateUserKyc, adjustUserWallet } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended' | 'banned'>('all');
  const [kycFilter, setKycFilter] = useState<'all' | 'Verified' | 'Pending' | 'Rejected' | 'Unverified'>('all');
  const [selectedUser, setSelectedUser] = useState<AdminManagedUser | null>(null);
  const [detailTab, setDetailTab] = useState<'overview' | 'transactions' | 'referrals' | 'logins' | 'devices'>('overview');
  const [adjustAmount, setAdjustAmount] = useState('25');
  const [adjustReason, setAdjustReason] = useState('Manual Enterprise Credit');

  const liveSelectedUser = selectedUser
    ? managedUsers.find((u) => u.id === selectedUser.id) || selectedUser
    : null;

  const filtered = managedUsers.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.country.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    const matchesKyc = kycFilter === 'all' || u.kycStatus === kycFilter;
    return matchesSearch && matchesStatus && matchesKyc;
  });

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white">User Management & Compliance</h2>
            <p className="text-xs text-slate-400">
              Inspect user accounts, adjust wallet balances, review referral performance, login logs, and registered devices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[230px]">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, country..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="banned">Banned</option>
            </select>

            <select
              value={kycFilter}
              onChange={(e) => setKycFilter(e.target.value as typeof kycFilter)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All KYC Levels</option>
              <option value="Verified">Verified</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
              <option value="Unverified">Unverified</option>
            </select>
          </div>
        </div>
      </div>

      {/* User List Table */}
      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No Matching Users Found"
          description="Try resetting your search query or status filters to inspect customer records."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setStatusFilter('all');
            setKycFilter('all');
          }}
        />
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase text-[10px] font-mono">
                <tr>
                  <th className="py-3 px-4">User Profile</th>
                  <th className="py-3 px-4">Country</th>
                  <th className="py-3 px-4">KYC</th>
                  <th className="py-3 px-4">Orders</th>
                  <th className="py-3 px-4 text-right">Wallet Balance</th>
                  <th className="py-3 px-4">Account Status</th>
                  <th className="py-3 px-4 text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => {
                      setSelectedUser(u);
                      setDetailTab('overview');
                    }}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-[11px] font-mono text-slate-400">{u.email}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{u.country}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                          u.kycStatus === 'Verified'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : u.kycStatus === 'Pending'
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}
                      >
                        {u.kycStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-200 tabular-nums">{u.totalOrders}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400 tabular-nums">
                      ${u.walletBalance.toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[11px] font-semibold uppercase font-mono ${
                          u.status === 'active'
                            ? 'text-emerald-400'
                            : u.status === 'suspended'
                            ? 'text-amber-400'
                            : 'text-rose-500'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedUser(u);
                          setDetailTab('overview');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3 text-indigo-400" />
                        <span>Details</span>
                      </button>

                      {u.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => updateUserStatus(u.id, 'suspended')}
                          className="px-2 py-1 rounded-lg bg-amber-950/40 hover:bg-amber-900/50 border border-amber-800/40 text-amber-300 text-[11px]"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateUserStatus(u.id, 'active')}
                          className="px-2 py-1 rounded-lg bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-800/40 text-emerald-300 text-[11px]"
                        >
                          Activate
                        </button>
                      )}

                      {u.status !== 'banned' && (
                        <button
                          type="button"
                          onClick={() => updateUserStatus(u.id, 'banned')}
                          className="px-2 py-1 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 border border-rose-800/40 text-rose-400 text-[11px]"
                        >
                          Ban
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {liveSelectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
            {/* Top Bar */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">{liveSelectedUser.name}</h3>
                  <span className="font-mono text-xs text-indigo-400">@{liveSelectedUser.username}</span>
                  <span
                    className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                      liveSelectedUser.status === 'active'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : liveSelectedUser.status === 'suspended'
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-rose-500/15 text-rose-400'
                    }`}
                  >
                    {liveSelectedUser.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  {liveSelectedUser.email} · {liveSelectedUser.phone} · {liveSelectedUser.country}
                </p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-tabs */}
            <div className="px-5 pt-3 border-b border-slate-800 flex items-center gap-1 overflow-x-auto text-xs">
              {[
                { key: 'overview', label: 'Profile & Controls' },
                { key: 'transactions', label: `Transactions (${liveSelectedUser.transactions.length})` },
                { key: 'referrals', label: 'Referral Details' },
                { key: 'logins', label: `Login History (${liveSelectedUser.loginHistory.length})` },
                { key: 'devices', label: `Devices (${liveSelectedUser.devices.length})` },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setDetailTab(t.key as typeof detailTab)}
                  className={`py-2 px-3 border-b-2 font-medium whitespace-nowrap transition-colors ${
                    detailTab === t.key
                      ? 'border-indigo-500 text-white'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-5 text-xs">
              {detailTab === 'overview' && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Wallet Balance</span>
                      <div className="text-lg font-mono font-bold text-emerald-400 mt-1 tabular-nums">
                        ${liveSelectedUser.walletBalance.toFixed(2)}
                      </div>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Total Spent</span>
                      <div className="text-lg font-mono font-bold text-white mt-1 tabular-nums">
                        ${liveSelectedUser.totalSpent.toFixed(2)}
                      </div>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Total Orders</span>
                      <div className="text-lg font-mono font-bold text-indigo-400 mt-1 tabular-nums">
                        {liveSelectedUser.totalOrders}
                      </div>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                      <span className="text-[10px] text-slate-500 uppercase font-mono">KYC Status</span>
                      <div className="text-sm font-bold text-white mt-1">{liveSelectedUser.kycStatus}</div>
                    </div>
                  </div>

                  {/* Wallet Adjustment Form */}
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                    <h4 className="font-semibold text-white flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-emerald-400" />
                      <span>Manual Wallet Balance Adjustment</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="number"
                        step="0.5"
                        value={adjustAmount}
                        onChange={(e) => setAdjustAmount(e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 font-mono text-white"
                        placeholder="Amount USD"
                      />
                      <input
                        type="text"
                        value={adjustReason}
                        onChange={(e) => setAdjustReason(e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white"
                        placeholder="Audit reason"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => adjustUserWallet(liveSelectedUser.id, Math.abs(Number(adjustAmount) || 0), adjustReason)}
                          className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                        >
                          + Credit
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustUserWallet(liveSelectedUser.id, -Math.abs(Number(adjustAmount) || 0), adjustReason)}
                          className="flex-1 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold"
                        >
                          - Debit
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Account & KYC Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 border border-slate-800 rounded-xl p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">KYC Decision:</span>
                      <button
                        type="button"
                        onClick={() => updateUserKyc(liveSelectedUser.id, 'Verified')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 font-semibold"
                      >
                        Approve KYC
                      </button>
                      <button
                        type="button"
                        onClick={() => updateUserKyc(liveSelectedUser.id, 'Rejected')}
                        className="px-3 py-1.5 rounded-lg bg-rose-600/20 text-rose-400 border border-rose-500/30 font-semibold"
                      >
                        Reject KYC
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateUserStatus(liveSelectedUser.id, 'active')}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Activate
                      </button>
                      <button
                        type="button"
                        onClick={() => updateUserStatus(liveSelectedUser.id, 'suspended')}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 font-semibold inline-flex items-center gap-1"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" /> Suspend
                      </button>
                      <button
                        type="button"
                        onClick={() => updateUserStatus(liveSelectedUser.id, 'banned')}
                        className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 font-semibold inline-flex items-center gap-1"
                      >
                        <Ban className="w-3.5 h-3.5" /> Ban User
                      </button>
                    </div>
                  </div>
                </>
              )}

              {detailTab === 'transactions' && (
                <div className="space-y-2">
                  {liveSelectedUser.transactions.map((tx) => (
                    <div key={tx.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-white uppercase font-mono">{tx.type}</span>
                        <span className="text-slate-400 ml-2">{tx.gateway}</span>
                        <p className="text-[11px] font-mono text-slate-500">{tx.reference} · {tx.timestamp}</p>
                      </div>
                      <span className={`font-mono font-bold ${tx.amount >= 0 ? 'text-emerald-400' : 'text-slate-200'}`}>
                        {tx.amount >= 0 ? `+$${tx.amount.toFixed(2)}` : `-$${Math.abs(tx.amount).toFixed(2)}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {detailTab === 'referrals' && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-indigo-400 font-semibold">
                    <Share2 className="w-4 h-4" /> Affiliate & Referral Overview
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Referral Code</span>
                      <span className="text-white font-bold">{liveSelectedUser.referralCode}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Referred By</span>
                      <span className="text-slate-300">{liveSelectedUser.referredBy || 'Organic'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Total Referrals</span>
                      <span className="text-indigo-400 font-bold">{liveSelectedUser.referralCount} users</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Total Earned</span>
                      <span className="text-emerald-400 font-bold">${liveSelectedUser.referralEarnings.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}

              {detailTab === 'logins' && (
                <div className="space-y-2">
                  {liveSelectedUser.loginHistory.map((lh) => (
                    <div key={lh.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <History className="w-4 h-4 text-sky-400" />
                        <div>
                          <div className="font-semibold text-white">{lh.device}</div>
                          <div className="text-[11px] font-mono text-slate-500">
                            {lh.ipAddress} · {lh.location} · {lh.timestamp}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-mono font-semibold ${
                          lh.status === 'failed' ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {lh.status.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {detailTab === 'devices' && (
                <div className="space-y-2">
                  {liveSelectedUser.devices.length === 0 ? (
                    <AdminEmptyState
                      title="No Registered Devices"
                      description="This account currently has no active or trusted device sessions."
                    />
                  ) : (
                    liveSelectedUser.devices.map((dev) => (
                      <div key={dev.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Smartphone className="w-4 h-4 text-indigo-400" />
                          <div>
                            <div className="font-semibold text-white">{dev.deviceName}</div>
                            <div className="text-[11px] font-mono text-slate-500">
                              {dev.os} · {dev.browser} · {dev.ipAddress}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`inline-flex items-center gap-1 text-[11px] font-mono ${dev.trusted ? 'text-emerald-400' : 'text-amber-400'}`}>
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {dev.trusted ? 'TRUSTED' : 'UNTRUSTED'}
                          </span>
                          <div className="text-[10px] text-slate-500 font-mono">{dev.lastActive}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
