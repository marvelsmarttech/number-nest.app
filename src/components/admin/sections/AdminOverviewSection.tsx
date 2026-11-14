import React from 'react';
import { useAdmin } from '../../../context/AdminContext';
import { useApp } from '../../../context/AppContext';
import { ADMIN_REPORT_SERIES } from '../../../data/adminMockData';
import {
  Users,
  ShoppingBag,
  Smartphone,
  Globe,
  Layers,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowDownLeft,
  Server,
  Activity,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export const AdminOverviewSection: React.FC = () => {
  const {
    managedUsers,
    managedNumbers,
    adminProviders,
    adminPayments,
    systemLogs,
    setActiveSection,
    autoFailoverEnabled,
  } = useAdmin();
  const { countries, services, orders } = useApp();

  const totalUsersCount = 5840 + managedUsers.length;
  const activeUsersCount = 1482 + managedUsers.filter((u) => u.status === 'active').length;
  const totalOrdersCount = 128491 + orders.length;
  const activeNumbersCount = managedNumbers.filter((n) => n.status === 'active').length + orders.filter((o) => o.status === 'active').length + 84;
  const availableNumbersCount =
    countries.reduce((sum, c) => sum + c.stockCount, 0) +
    managedNumbers.filter((n) => n.status === 'available').reduce((s, n) => s + n.stockCount, 0);

  const pendingTransactionsCount = adminPayments.filter((p) => p.status === 'pending').length;
  const pendingWithdrawalsCount = adminPayments.filter(
    (p) => p.category === 'withdrawal' && p.status === 'pending'
  ).length;
  const healthyProvidersCount = adminProviders.filter((p) => p.healthStatus === 'healthy').length;

  const dailyRev = ADMIN_REPORT_SERIES.dailySales[ADMIN_REPORT_SERIES.dailySales.length - 1];

  return (
    <div className="space-y-6">
      {/* Row 1: Primary Financial & Scale KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Revenue (Monthly Sales)</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white font-mono mt-2 tabular-nums">$148,920.40</p>
          <p className="text-[11px] text-emerald-400 font-mono mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +24.8% vs previous month
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Net Profit (28.0% Margin)</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-400 font-mono mt-2 tabular-nums">$41,720.00</p>
          <p className="text-[11px] text-slate-400 font-mono mt-1">
            Daily Sales: <span className="text-white">${dailyRev.sales.toLocaleString()}</span> · Profit ${dailyRev.profit.toLocaleString()}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Users / Active Users</span>
            <Users className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-bold text-white font-mono mt-2 tabular-nums">
            {totalUsersCount.toLocaleString()} <span className="text-sm text-emerald-400">/ {activeUsersCount.toLocaleString()}</span>
          </p>
          <p className="text-[11px] text-slate-400 font-mono mt-1">
            Active 24h sessions · {managedUsers.filter((u) => u.kycStatus === 'Pending').length} KYC pending
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Orders Processed</span>
            <ShoppingBag className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-indigo-400 font-mono mt-2 tabular-nums">
            {totalOrdersCount.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 font-mono mt-1">
            99.82% OTP completion · Avg 2.4s delivery
          </p>
        </div>
      </div>

      {/* Row 2: Operational & Inventory Counters (8 Compact Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <button
          type="button"
          onClick={() => setActiveSection('numbers')}
          className="text-left bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl p-3.5 transition-colors"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Active Numbers</span>
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-lg font-bold font-mono text-emerald-400 mt-1 tabular-nums">{activeNumbersCount}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('numbers')}
          className="text-left bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl p-3.5 transition-colors"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Available Pool</span>
            <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-lg font-bold font-mono text-white mt-1 tabular-nums">
            {(availableNumbersCount / 1000).toFixed(1)}k
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('countries')}
          className="text-left bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl p-3.5 transition-colors"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Total Countries</span>
            <Globe className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-lg font-bold font-mono text-white mt-1 tabular-nums">{countries.length}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('services')}
          className="text-left bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl p-3.5 transition-colors"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Total Services</span>
            <Layers className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-lg font-bold font-mono text-white mt-1 tabular-nums">{services.length}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('payments')}
          className="text-left bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-xl p-3.5 transition-colors"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Pending Txns</span>
            <Clock className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-lg font-bold font-mono text-amber-400 mt-1 tabular-nums">{pendingTransactionsCount}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('payments')}
          className="text-left bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-xl p-3.5 transition-colors"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Pending Payouts</span>
            <ArrowDownLeft className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-lg font-bold font-mono text-rose-400 mt-1 tabular-nums">{pendingWithdrawalsCount}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('providers')}
          className="text-left bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-3.5 transition-colors"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Provider Status</span>
            <Server className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-lg font-bold font-mono text-emerald-400 mt-1 tabular-nums">
            {healthyProvidersCount}/{adminProviders.length} UP
          </div>
        </button>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Server Status</span>
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-sm font-bold font-mono text-emerald-400 mt-1.5 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>99.99% OK</span>
          </div>
        </div>
      </div>

      {/* Charts: Daily Sales & Profit + Monthly Revenue Trajectory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Daily Sales & Net Profit (7-Day Telemetry)</h3>
              <p className="text-xs text-slate-400">Gross sales (emerald) vs net margin profit (indigo)</p>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
              Failover: {autoFailoverEnabled ? 'ACTIVE' : 'PAUSED'}
            </span>
          </div>
          <svg viewBox="0 0 560 155" className="w-full h-44 overflow-visible">
            {ADMIN_REPORT_SERIES.dailySales.map((pt, idx) => {
              const x = idx * 78 + 20;
              const revH = (pt.sales / 30000) * 115;
              const profH = (pt.profit / 30000) * 115;
              return (
                <g key={pt.day}>
                  <rect x={x} y={125 - revH} width="18" height={revH} rx="4" fill="#10b981" fillOpacity="0.85" />
                  <rect x={x + 22} y={125 - profH} width="18" height={profH} rx="4" fill="#6366f1" fillOpacity="0.9" />
                  <text x={x + 20} y="145" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="monospace">
                    {pt.day}
                  </text>
                </g>
              );
            })}
            <line x1="10" y1="125" x2="550" y2="125" stroke="#1e293b" strokeWidth="1" />
          </svg>
        </div>

        {/* Cluster & Server Health Card */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Infrastructure & Server Nodes</h3>
            <span className="text-[11px] font-mono text-emerald-400">ALL NODES HEALTHY</span>
          </div>

          <div className="space-y-3 text-xs">
            {[
              { name: 'Laravel 12 API Cluster (US-East / EU-Central)', cpu: '24%', mem: '41%', latency: '18ms', ok: true },
              { name: 'Redis Queue & Horizon Workers (SMS Webhooks)', cpu: '31%', mem: '52%', latency: '4ms', ok: true },
              { name: 'Laravel Reverb WebSocket Real-Time Stream', cpu: '19%', mem: '36%', latency: '11ms', ok: true },
              { name: 'MySQL 8.4 Primary + Read Replica', cpu: '28%', mem: '64%', latency: '6ms', ok: true },
            ].map((node) => (
              <div key={node.name} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200 truncate pr-2">{node.name}</span>
                  <span className="text-[10px] font-mono text-emerald-400 shrink-0">{node.latency}</span>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400">
                  <span>CPU: <strong className="text-white">{node.cpu}</strong></span>
                  <span>RAM: <strong className="text-white">{node.mem}</strong></span>
                  <span className="text-emerald-400 ml-auto">HTTP 200</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SMS Provider Live Strip + Recent Activities Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">SMS Provider Health</h3>
            <button
              type="button"
              onClick={() => setActiveSection('providers')}
              className="text-xs text-indigo-400 hover:underline"
            >
              Manage Routes
            </button>
          </div>
          <div className="space-y-2.5">
            {adminProviders.map((prov) => (
              <div key={prov.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-slate-800 font-mono font-bold text-slate-200 flex items-center justify-center">
                    #{prov.priority}
                  </span>
                  <div>
                    <div className="font-semibold text-white">{prov.name}</div>
                    <div className="text-[11px] font-mono text-slate-500">
                      {prov.latencyMs}ms · {prov.successRate24h}% SLA
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  {prov.healthStatus === 'healthy' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> HEALTHY
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-400">
                      <AlertTriangle className="w-3.5 h-3.5" /> {prov.healthStatus.toUpperCase()}
                    </span>
                  )}
                  <div className="text-[11px] font-mono text-slate-400">${prov.balanceUsd.toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Recent System Activities</h3>
              <p className="text-xs text-slate-400">Latest platform operations, security events, and purchases</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('logs')}
              className="text-xs text-indigo-400 hover:underline"
            >
              View All Logs
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/70 text-[10px] font-mono uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">Actor</th>
                  <th className="py-2.5 px-4">Action</th>
                  <th className="py-2.5 px-4">Target</th>
                  <th className="py-2.5 px-4 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {systemLogs.slice(0, 6).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-mono text-slate-200 truncate max-w-[140px]">{log.actor}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          log.status === 'error'
                            ? 'text-rose-400'
                            : log.status === 'warning'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-400 truncate max-w-[180px]">{log.target}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
