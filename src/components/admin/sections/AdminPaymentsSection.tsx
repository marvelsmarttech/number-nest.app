import React, { useState, useMemo } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import { AdminPaymentItem } from '../../../types/admin';
import { AdminEmptyState } from '../AdminUiStates';
import {
  Search,
  CheckCircle2,
  XCircle,
  CreditCard,
  AlertTriangle,
  Clock,
} from 'lucide-react';

type PaymentTab =
  | 'all'
  | 'deposit'
  | 'withdrawal'
  | 'pending_payment'
  | 'manual_approval'
  | 'refund_request'
  | 'chargeback';

const TABS: { key: PaymentTab; label: string }[] = [
  { key: 'all', label: 'All Ledger' },
  { key: 'deposit', label: 'Deposits' },
  { key: 'withdrawal', label: 'Withdrawals' },
  { key: 'pending_payment', label: 'Pending Payments' },
  { key: 'manual_approval', label: 'Manual Approvals' },
  { key: 'refund_request', label: 'Refund Requests' },
  { key: 'chargeback', label: 'Chargebacks' },
];

export const AdminPaymentsSection: React.FC = () => {
  const { adminPayments, resolveAdminPayment } = useAdmin();

  const [tab, setTab] = useState<PaymentTab>('all');
  const [gatewayFilter, setGatewayFilter] = useState<'all' | AdminPaymentItem['gateway']>('all');
  const [search, setSearch] = useState('');

  const summary = useMemo(() => {
    const completedDeposits = adminPayments
      .filter((p) => p.category === 'deposit' && (p.status === 'completed' || p.status === 'approved'))
      .reduce((s, p) => s + p.amount, 0);
    const pendingTotal = adminPayments
      .filter((p) => p.status === 'pending')
      .reduce((s, p) => s + p.amount, 0);
    const disputedTotal = adminPayments
      .filter((p) => p.category === 'chargeback')
      .reduce((s, p) => s + p.amount, 0);
    return {
      completedDeposits,
      pendingTotal,
      pendingCount: adminPayments.filter((p) => p.status === 'pending').length,
      disputedTotal,
    };
  }, [adminPayments]);

  const filtered = useMemo(() => {
    return adminPayments.filter((p) => {
      if (tab !== 'all' && p.category !== tab) return false;
      if (gatewayFilter !== 'all' && p.gateway !== gatewayFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          p.reference.toLowerCase().includes(q) ||
          p.userEmail.toLowerCase().includes(q) ||
          p.userName.toLowerCase().includes(q) ||
          p.note.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [adminPayments, tab, gatewayFilter, search]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Verified Deposits</div>
            <div className="text-xl font-bold text-emerald-400 font-mono tabular-nums mt-1">
              ${summary.completedDeposits.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Paystack, Flutterwave, Stripe & Crypto</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Pending Queue</div>
            <div className="text-xl font-bold text-amber-400 font-mono tabular-nums mt-1">
              ${summary.pendingTotal.toFixed(2)}{' '}
              <span className="text-xs text-slate-400 font-normal">({summary.pendingCount} items)</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Requires finance review</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Active Chargebacks</div>
            <div className="text-xl font-bold text-rose-400 font-mono tabular-nums mt-1">
              ${summary.disputedTotal.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Stripe & card issuer disputes</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((t) => {
          const count =
            t.key === 'all' ? adminPayments.length : adminPayments.filter((p) => p.category === t.key).length;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                tab === t.key
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {t.label} <span className="ml-1 font-mono opacity-80">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Search & Gateway Filter */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference ID, customer email, or reconciliation note..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={gatewayFilter}
          onChange={(e) => setGatewayFilter(e.target.value as 'all' | AdminPaymentItem['gateway'])}
          className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Payment Gateways</option>
          <option value="Paystack">Paystack</option>
          <option value="Flutterwave">Flutterwave</option>
          <option value="Stripe">Stripe</option>
          <option value="Cryptocurrency">Cryptocurrency</option>
        </select>
      </div>

      {/* Payments Table */}
      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No payment transactions match your filters"
          description="Try switching category tabs or clearing the gateway filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setTab('all');
            setGatewayFilter('all');
            setSearch('');
          }}
        />
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Reference & Timestamp</th>
                  <th className="px-4 py-3.5 font-semibold">Customer</th>
                  <th className="px-4 py-3.5 font-semibold">Category / Gateway</th>
                  <th className="px-4 py-3.5 font-semibold">Amount</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-bold text-white">{p.reference}</div>
                      <div className="text-[11px] text-slate-500">{p.timestamp}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-200">{p.userName}</div>
                      <div className="text-[11px] text-slate-400">{p.userEmail}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-slate-200 font-medium capitalize">{p.category.replace('_', ' ')}</div>
                      <div className="text-[11px] text-indigo-400">{p.gateway} · {p.note}</div>
                    </td>
                    <td className="px-4 py-3.5 font-mono tabular-nums font-bold text-white">
                      ${p.amount.toFixed(2)} <span className="text-[10px] text-slate-400 font-normal">{p.currency}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                          p.status === 'completed' || p.status === 'approved'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : p.status === 'pending'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {p.status === 'pending' || p.status === 'disputed' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => resolveAdminPayment(p.id, 'approved')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => resolveAdminPayment(p.id, 'rejected')}
                            className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-[11px] font-semibold text-rose-300 inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3 h-3" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 font-mono">Reconciled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
