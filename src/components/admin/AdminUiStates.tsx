import React from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export const AdminLoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-6 animate-pulse">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="h-3 w-28 bg-slate-800 rounded" />
          <div className="h-7 w-24 bg-slate-800 rounded" />
          <div className="h-2.5 w-36 bg-slate-800/80 rounded" />
        </div>
      ))}
    </div>
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
      <div className="h-4 w-48 bg-slate-800 rounded mb-4" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 bg-slate-950/70 border border-slate-800/70 rounded-xl" />
      ))}
    </div>
  </div>
);

export const AdminEmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="p-12 text-center bg-slate-900/60 border border-slate-800 rounded-2xl space-y-3">
    <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center mx-auto text-slate-400">
      <Inbox className="w-6 h-6" />
    </div>
    <h3 className="text-sm font-bold text-white">{title}</h3>
    <p className="text-xs text-slate-400 max-w-md mx-auto">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const AdminErrorState: React.FC<{
  message: string;
  onRetry: () => void;
}> = ({ message, onRetry }) => (
  <div className="p-10 text-center bg-rose-950/20 border border-rose-900/50 rounded-2xl space-y-4">
    <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto text-rose-400">
      <AlertTriangle className="w-6 h-6" />
    </div>
    <div>
      <h3 className="text-base font-bold text-white">Failed to Fetch Admin Telemetry</h3>
      <p className="text-xs text-rose-300 mt-1 max-w-lg mx-auto font-mono">{message}</p>
    </div>
    <button
      type="button"
      onClick={onRetry}
      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-2 transition-colors"
    >
      <RefreshCw className="w-3.5 h-3.5" />
      <span>Retry Connection</span>
    </button>
  </div>
);
