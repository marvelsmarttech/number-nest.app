import React, { useState, useMemo } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import { AdminCouponItem } from '../../../types/admin';
import { AdminEmptyState } from '../AdminUiStates';
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  Ticket,
  X,
  CheckCircle2,
} from 'lucide-react';

export const AdminCouponsSection: React.FC = () => {
  const { adminCoupons, addAdminCoupon, updateAdminCoupon, deleteAdminCoupon } = useAdmin();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AdminCouponItem['status']>('all');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCouponItem | null>(null);

  const [code, setCode] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [discountPercent, setDiscountPercent] = useState('20');
  const [maxUses, setMaxUses] = useState('1000');
  const [minSpendUsd, setMinSpendUsd] = useState('10');
  const [expiresAt, setExpiresAt] = useState('2026-12-31');
  const [status, setStatus] = useState<AdminCouponItem['status']>('active');

  const filtered = useMemo(() => {
    return adminCoupons.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!c.code.toLowerCase().includes(q) && !c.campaignName.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [adminCoupons, statusFilter, search]);

  const openAdd = () => {
    setCode('');
    setCampaignName('');
    setDiscountPercent('20');
    setMaxUses('1000');
    setMinSpendUsd('10');
    setExpiresAt('2026-12-31');
    setStatus('active');
    setIsAddOpen(true);
  };

  const openEdit = (c: AdminCouponItem) => {
    setEditing(c);
    setCode(c.code);
    setCampaignName(c.campaignName);
    setDiscountPercent(String(c.discountPercent));
    setMaxUses(String(c.maxUses));
    setMinSpendUsd(String(c.minSpendUsd));
    setExpiresAt(c.expiresAt);
    setStatus(c.status);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    addAdminCoupon({
      code: code.trim().toUpperCase(),
      campaignName: campaignName.trim() || 'Promotional Campaign',
      discountPercent: Number(discountPercent) || 15,
      maxUses: Number(maxUses) || 500,
      minSpendUsd: Number(minSpendUsd) || 5,
      expiresAt,
      status,
    });
    setIsAddOpen(false);
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateAdminCoupon(editing.id, {
      code: code.trim().toUpperCase(),
      campaignName: campaignName.trim(),
      discountPercent: Number(discountPercent) || editing.discountPercent,
      maxUses: Number(maxUses) || editing.maxUses,
      minSpendUsd: Number(minSpendUsd) || editing.minSpendUsd,
      expiresAt,
      status,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Ticket className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Coupons & Promo Campaigns ({adminCoupons.length})</h2>
            <p className="text-xs text-slate-400">Create discount codes, track redemption limits, and schedule campaign expirations.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Add Coupon
        </button>
      </div>

      {/* Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search coupon code or promo campaign name..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | AdminCouponItem['status'])}
          className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Campaign States</option>
          <option value="active">Active</option>
          <option value="scheduled">Scheduled</option>
          <option value="expired">Expired</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No promo coupons found"
          description="Clear search or launch a new promotional campaign."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setStatusFilter('all');
          }}
        />
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Promo Code</th>
                  <th className="px-4 py-3.5 font-semibold">Campaign</th>
                  <th className="px-4 py-3.5 font-semibold">Discount / Min Spend</th>
                  <th className="px-4 py-3.5 font-semibold">Usage Limits</th>
                  <th className="px-4 py-3.5 font-semibold">Expiration</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((c) => {
                  const pct = Math.min(100, Math.round((c.usedCount / Math.max(1, c.maxUses)) * 100));
                  return (
                    <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3.5 font-mono font-bold text-indigo-300">{c.code}</td>
                      <td className="px-4 py-3.5 font-medium text-white">{c.campaignName}</td>
                      <td className="px-4 py-3.5 font-mono tabular-nums">
                        <span className="text-emerald-400 font-bold">{c.discountPercent}% OFF</span>
                        <span className="text-slate-500 ml-2">(Min ${c.minSpendUsd.toFixed(0)})</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 mb-1">
                          <span>{c.usedCount.toLocaleString()}</span>
                          <span className="text-slate-500">/ {c.maxUses.toLocaleString()}</span>
                        </div>
                        <div className="w-32 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-300">{c.expiresAt}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                            c.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : c.status === 'scheduled'
                              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                              : c.status === 'expired'
                              ? 'bg-slate-800 text-slate-400 border border-slate-700'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(c)}
                            className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white"
                            title="Edit coupon"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteAdminCoupon(c.id)}
                            className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-950/60 border border-slate-800 text-slate-400 hover:text-rose-400"
                            title="Delete coupon"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Coupon Modal */}
      {(isAddOpen || editing) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <form
            onSubmit={editing ? handleEdit : handleAdd}
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                {editing ? `Edit Coupon ${editing.code}` : 'Create Promo Coupon'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddOpen(false);
                  setEditing(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Coupon Code</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="SPRING30"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as AdminCouponItem['status'])}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="active">Active</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="disabled">Disabled</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Campaign Name</label>
                <input
                  type="text"
                  required
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="Enterprise Spring Promo"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Discount (%)</label>
                  <input
                    type="number"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Max Uses</label>
                  <input
                    type="number"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Min Spend ($)</label>
                  <input
                    type="number"
                    value={minSpendUsd}
                    onChange={(e) => setMinSpendUsd(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Expiration Date</label>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddOpen(false);
                  setEditing(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> {editing ? 'Save Coupon' : 'Create Coupon'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
