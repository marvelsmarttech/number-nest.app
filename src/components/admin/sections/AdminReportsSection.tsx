import React, { useState } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import { useApp } from '../../../context/AppContext';
import { ADMIN_REPORT_SERIES } from '../../../data/adminMockData';
import {
  BarChart3,
  Download,
  TrendingUp,
  Globe,
  Layers,
  Wallet,
  Server,
} from 'lucide-react';

export const AdminReportsSection: React.FC = () => {
  const { adminProviders, adminPayments, managedUsers } = useAdmin();
  const { countries, services, addToast } = useApp();
  const [timeframe, setTimeframe] = useState<'6m' | '7d'>('6m');

  const series = timeframe === '6m' ? ADMIN_REPORT_SERIES.monthlyRevenue : ADMIN_REPORT_SERIES.dailySales;
  const maxRevenue = Math.max(
    ...series.map((d) => ('revenue' in d ? d.revenue : d.sales)),
    1
  );

  const totalUserWalletFloat = managedUsers.reduce((s, u) => s + u.walletBalance, 0);
  const totalUserSpent = managedUsers.reduce((s, u) => s + u.totalSpent, 0);

  const exportCsvReport = () => {
    const header = 'Reference,Customer,Category,Gateway,Amount,Currency,Status,Timestamp\n';
    const rows = adminPayments
      .map(
        (p) =>
          `"${p.reference}","${p.userEmail}","${p.category}","${p.gateway}",${p.amount.toFixed(
            2
          )},"${p.currency}","${p.status}","${p.timestamp}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `numbernest-financial-report-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addToast('success', 'Report Exported', 'Transaction & revenue ledger downloaded as CSV.');
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTimeframe('6m')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              timeframe === '6m'
                ? 'bg-indigo-600 border-indigo-500 text-white'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            6-Month Revenue & Growth
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('7d')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              timeframe === '7d'
                ? 'bg-indigo-600 border-indigo-500 text-white'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            7-Day Sales & Orders
          </button>
        </div>

        <button
          type="button"
          onClick={exportCsvReport}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Export Transaction CSV
        </button>
      </div>

      {/* Revenue, Sales & User Growth Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                {timeframe === '6m'
                  ? 'Monthly Revenue, Net Profit & Order Volume'
                  : 'Daily Sales, Net Margin & Orders'}
              </h3>
              <p className="text-xs text-slate-400">Aggregated platform billing and OTP fulfillment volume</p>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1.5 text-indigo-400">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" /> Gross Revenue
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Net Profit
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-7 gap-3 items-end h-52 pt-4">
            {series.map((d, idx) => {
              const revVal = 'revenue' in d ? d.revenue : d.sales;
              const label = 'month' in d ? d.month : d.day;
              const revH = Math.round((revVal / maxRevenue) * 145);
              const profH = Math.round((d.profit / maxRevenue) * 145);
              return (
                <div key={idx} className="flex flex-col items-center gap-2">
                  <div className="w-full flex items-end justify-center gap-1 h-40">
                    <div
                      className="w-4 sm:w-5 rounded-t-md bg-indigo-500/80 hover:bg-indigo-400 transition-all"
                      style={{ height: `${revH}px` }}
                      title={`Revenue: $${revVal.toLocaleString()}`}
                    />
                    <div
                      className="w-4 sm:w-5 rounded-t-md bg-emerald-500/80 hover:bg-emerald-400 transition-all"
                      style={{ height: `${profH}px` }}
                      title={`Profit: $${d.profit.toLocaleString()}`}
                    />
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">{label}</div>
                  <div className="text-[10px] font-mono text-slate-500">{(d.orders / 1000).toFixed(1)}k</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* User Growth & Wallet Statistics */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" /> User Growth Trajectory
            </h3>
            <div className="space-y-2">
              {ADMIN_REPORT_SERIES.monthlyRevenue.slice(-4).map((m) => (
                <div key={m.month} className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-400">{m.month} 2026</span>
                  <div className="flex-1 mx-3 h-2 bg-slate-950 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${Math.round((m.users / 6000) * 100)}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-white tabular-nums">{m.users.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-amber-400" /> Wallet Statistics
            </h3>
            <div className="flex justify-between text-xs pt-1">
              <span className="text-slate-400">Customer Wallet Float</span>
              <span className="font-mono font-bold text-white">${totalUserWalletFloat.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Cumulative Wallet Spend</span>
              <span className="font-mono font-bold text-emerald-400">${totalUserSpent.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Net Carrier Gross Margin</span>
              <span className="font-mono font-bold text-indigo-400">28.0%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Countries, Services & SMS Provider Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-400" /> Top Countries by Volume
          </h3>
          <div className="space-y-2.5 text-xs">
            {countries.slice(0, 5).map((c) => (
              <div key={c.id} className="flex items-center justify-between">
                <span className="text-slate-200">
                  {c.flag} {c.name}
                </span>
                <span className="font-mono text-emerald-400">{c.successRate}% SLA · {c.stockCount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" /> Top Verified Services
          </h3>
          <div className="space-y-2.5 text-xs">
            {services.slice(0, 5).map((s) => (
              <div key={s.id} className="flex items-center justify-between">
                <span className="text-slate-200">{s.name}</span>
                <span className="font-mono text-indigo-400">{s.priceMultiplier.toFixed(2)}x · {s.successRate}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-amber-400" /> SMS Provider Performance
          </h3>
          <div className="space-y-2.5 text-xs">
            {adminProviders.map((p) => (
              <div key={p.id} className="flex items-center justify-between">
                <span className="text-slate-200 font-medium">{p.name}</span>
                <span className="font-mono text-emerald-400">
                  {p.successRate24h}% · {p.latencyMs}ms
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction Reports Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-white">Recent Transaction Settlement Report</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">Reference</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Gateway</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Amount</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {adminPayments.slice(0, 6).map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4 font-mono text-white">{p.reference}</td>
                  <td className="py-3 pr-4 text-slate-300">{p.userEmail}</td>
                  <td className="py-3 pr-4 text-indigo-400">{p.gateway}</td>
                  <td className="py-3 pr-4 capitalize text-slate-400">{p.category.replace('_', ' ')}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-emerald-400 font-bold">${p.amount.toFixed(2)}</td>
                  <td className="py-3 text-right uppercase font-mono text-[11px] text-slate-300">{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
