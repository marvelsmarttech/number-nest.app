import React, { useState } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import {
  Activity,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  ShieldCheck,
  Zap,
  Server,
  Power,
} from 'lucide-react';

export const AdminProvidersSection: React.FC = () => {
  const {
    adminProviders,
    autoFailoverEnabled,
    toggleAutoFailover,
    loadBalancingEnabled,
    toggleLoadBalancing,
    toggleAdminProviderHealth,
    toggleProviderFailover,
    reorderAdminProviderPriority,
    updateProviderWeight,
    pingAdminProvider,
  } = useAdmin();

  const [pingingId, setPingingId] = useState<string | null>(null);

  const sortedProviders = [...adminProviders].sort((a, b) => a.priority - b.priority);
  const totalOrders24h = sortedProviders.reduce((sum, p) => sum + p.orders24h, 0);
  const totalBalance = sortedProviders.reduce((sum, p) => sum + p.balanceUsd, 0);
  const totalPool = sortedProviders.reduce((sum, p) => sum + p.availablePool, 0);

  const handlePing = async (id: string) => {
    setPingingId(id);
    await pingAdminProvider(id);
    setPingingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Orchestration Header Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Automatic Failover</div>
            <div className="text-sm font-bold text-white mt-1">
              {autoFailoverEnabled ? 'Active Multi-Route' : 'Manual Routing Only'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Auto-reroute on &gt;300ms or HTTP 5xx</div>
          </div>
          <button
            type="button"
            onClick={toggleAutoFailover}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
              autoFailoverEnabled
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {autoFailoverEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Load Balancing</div>
            <div className="text-sm font-bold text-white mt-1">
              {loadBalancingEnabled ? 'Weighted Distribution' : 'Strict Priority #1'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Balances carrier concurrency</div>
          </div>
          <button
            type="button"
            onClick={toggleLoadBalancing}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
              loadBalancingEnabled
                ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {loadBalancingEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">24h Carrier Volume</div>
          <div className="text-xl font-bold text-white font-mono tabular-nums mt-1">
            {totalOrders24h.toLocaleString()} <span className="text-xs text-slate-400 font-normal">orders</span>
          </div>
          <div className="text-[11px] text-emerald-400 mt-0.5">{totalPool.toLocaleString()} live SIM slots</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Upstream Float Reserve</div>
          <div className="text-xl font-bold text-emerald-400 font-mono tabular-nums mt-1">
            ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Across 4 integrated SMS gateways</div>
        </div>
      </div>

      {/* Provider Cards & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {sortedProviders.map((prov, index) => (
          <div
            key={prov.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-mono font-bold text-indigo-400 text-sm">
                  #{prov.priority}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white">{prov.name}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                        prov.healthStatus === 'healthy'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : prov.healthStatus === 'degraded'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {prov.healthStatus}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-300">
                      API: {prov.apiStatus}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5 truncate max-w-xs">
                    {prov.apiEndpoint}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => reorderAdminProviderPriority(prov.id, 'up')}
                  className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-30"
                  title="Increase priority"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === sortedProviders.length - 1}
                  onClick={() => reorderAdminProviderPriority(prov.id, 'down')}
                  className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-30"
                  title="Decrease priority"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Provider Metrics */}
            <div className="grid grid-cols-4 gap-2 text-xs">
              <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-2.5">
                <div className="text-[10px] text-slate-500">Latency</div>
                <div className="font-mono font-bold text-white mt-0.5">{prov.latencyMs}ms</div>
              </div>
              <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-2.5">
                <div className="text-[10px] text-slate-500">24h SLA</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">{prov.successRate24h}%</div>
              </div>
              <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-2.5">
                <div className="text-[10px] text-slate-500">Orders (24h)</div>
                <div className="font-mono font-bold text-indigo-400 mt-0.5">{prov.orders24h.toLocaleString()}</div>
              </div>
              <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-2.5">
                <div className="text-[10px] text-slate-500">Credit Balance</div>
                <div className="font-mono font-bold text-white mt-0.5">${prov.balanceUsd.toFixed(0)}</div>
              </div>
            </div>

            {/* Load Balance Weight & Failover Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
              <div className="flex items-center gap-3 flex-1">
                <span className="text-[11px] text-slate-400 whitespace-nowrap">Traffic Weight:</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={prov.loadBalanceWeight}
                  onChange={(e) => updateProviderWeight(prov.id, Number(e.target.value))}
                  className="flex-1 accent-indigo-500"
                />
                <span className="font-mono font-bold text-indigo-400 w-9 text-right">{prov.loadBalanceWeight}%</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleProviderFailover(prov.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors inline-flex items-center gap-1 ${
                    prov.failoverEnabled
                      ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  <Zap className="w-3 h-3" /> Failover: {prov.failoverEnabled ? 'Ready' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => handlePing(prov.id)}
                  disabled={pingingId === prov.id}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-200 inline-flex items-center gap-1"
                >
                  <RefreshCw className={`w-3 h-3 text-emerald-400 ${pingingId === prov.id ? 'animate-spin' : ''}`} />
                  <span>Ping API</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleAdminProviderHealth(prov.id)}
                  className={`p-1.5 rounded-lg border transition-colors ${
                    prov.healthStatus === 'healthy'
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                  }`}
                  title={prov.healthStatus === 'healthy' ? 'Take provider offline' : 'Bring provider online'}
                >
                  <Power className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Comparative Provider Statistics Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400" /> Provider Telemetry & Failover Matrix
          </h3>
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Heartbeat checks every 15s
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">Priority</th>
                <th className="py-2.5 pr-4">Gateway</th>
                <th className="py-2.5 pr-4">Available SIM Pool</th>
                <th className="py-2.5 pr-4">Weight</th>
                <th className="py-2.5 pr-4">24h Delivery</th>
                <th className="py-2.5 text-right">Last Heartbeat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {sortedProviders.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4 font-mono text-indigo-400 font-bold">Tier {p.priority}</td>
                  <td className="py-3 pr-4 font-semibold text-white flex items-center gap-2">
                    <Server className="w-3.5 h-3.5 text-slate-400" /> {p.name}
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-300">{p.availablePool.toLocaleString()}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-300">{p.loadBalanceWeight}%</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-emerald-400">{p.successRate24h}%</td>
                  <td className="py-3 text-right text-slate-400">{p.lastCheckedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
