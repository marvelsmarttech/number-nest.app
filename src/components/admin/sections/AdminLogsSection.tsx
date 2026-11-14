import React, { useState, useMemo } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import { AdminSystemLog } from '../../../types/admin';
import { AdminEmptyState } from '../AdminUiStates';
import {
  Search,
  ShieldAlert,
  Activity,
  KeyRound,
  FileCheck,
} from 'lucide-react';

const LOG_TABS: { key: 'all' | AdminSystemLog['type']; label: string }[] = [
  { key: 'all', label: 'All Logs' },
  { key: 'activity', label: 'Activity Logs' },
  { key: 'login', label: 'Login Logs' },
  { key: 'security', label: 'Security Logs' },
  { key: 'audit', label: 'Audit Logs' },
];

export const AdminLogsSection: React.FC = () => {
  const { systemLogs } = useAdmin();
  const [tab, setTab] = useState<'all' | AdminSystemLog['type']>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AdminSystemLog['status']>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return systemLogs.filter((l) => {
      if (tab !== 'all' && l.type !== tab) return false;
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          l.actor.toLowerCase().includes(q) ||
          l.action.toLowerCase().includes(q) ||
          l.target.toLowerCase().includes(q) ||
          l.ipAddress.toLowerCase().includes(q) ||
          l.details.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [systemLogs, tab, statusFilter, search]);

  const typeBadge = (type: AdminSystemLog['type']) => {
    switch (type) {
      case 'security':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-bold uppercase">
            <ShieldAlert className="w-3 h-3" /> Security
          </span>
        );
      case 'login':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-bold uppercase">
            <KeyRound className="w-3 h-3" /> Login
          </span>
        );
      case 'audit':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold uppercase">
            <FileCheck className="w-3 h-3" /> Audit
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold uppercase">
            <Activity className="w-3 h-3" /> Activity
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Log Category Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {LOG_TABS.map((t) => {
          const count =
            t.key === 'all' ? systemLogs.length : systemLogs.filter((l) => l.type === t.key).length;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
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

      {/* Search & Severity Filter */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, IP address, endpoint, event action, or payload..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | AdminSystemLog['status'])}
          className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Severities</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="error">Error / Blocked</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No system log events match your filter"
          description="Clear search or switch log stream category."
          actionLabel="Reset Filters"
          onAction={() => {
            setTab('all');
            setStatusFilter('all');
            setSearch('');
          }}
        />
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Stream</th>
                  <th className="px-4 py-3.5 font-semibold">Action & Target</th>
                  <th className="px-4 py-3.5 font-semibold">Actor & IP</th>
                  <th className="px-4 py-3.5 font-semibold">Telemetry / Details</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Status & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3.5">{typeBadge(l.type)}</td>
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-bold text-white">{l.action}</div>
                      <div className="text-[11px] text-indigo-400">{l.target}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-slate-200 font-medium">{l.actor}</div>
                      <div className="text-[11px] font-mono text-slate-500">{l.ipAddress}</div>
                    </td>
                    <td className="px-4 py-3.5 max-w-md">
                      <div className="text-slate-300 font-mono text-[11px] break-all">{l.details}</div>
                      {(l.httpCode || l.latencyMs) && (
                        <div className="text-[10px] font-mono text-emerald-400 mt-0.5">
                          HTTP {l.httpCode || 200} · {l.latencyMs || 0}ms
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                          l.status === 'success'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : l.status === 'warning'
                            ? 'bg-amber-500/10 text-amber-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}
                      >
                        {l.status}
                      </span>
                      <div className="text-[11px] text-slate-500 mt-1">{l.timestamp}</div>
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
