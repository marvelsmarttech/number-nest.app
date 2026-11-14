import React, { useState, useMemo } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import { AdminSupportTicket } from '../../../types/admin';
import { AdminEmptyState } from '../AdminUiStates';
import {
  Search,
  Headphones,
  Send,
  Lock,
  MessageSquare,
} from 'lucide-react';

export const AdminSupportSection: React.FC = () => {
  const {
    adminTickets,
    replyToAdminTicket,
    addInternalTicketNote,
    updateAdminTicketStatus,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string>(adminTickets[0]?.id || '');

  const [replyText, setReplyText] = useState('');
  const [noteText, setNoteText] = useState('');

  const filtered = useMemo(() => {
    return adminTickets.filter((t) => {
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          t.ticketNumber.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.userEmail.toLowerCase().includes(q) ||
          t.userName.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [adminTickets, categoryFilter, statusFilter, search]);

  const activeTicket =
    filtered.find((t) => t.id === selectedId) || filtered[0] || null;

  const stats = {
    open: adminTickets.filter((t) => t.status === 'open').length,
    inProgress: adminTickets.filter((t) => t.status === 'in_progress' || t.status === 'waiting_customer').length,
    resolved: adminTickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length,
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    replyToAdminTicket(activeTicket.id, replyText.trim());
    setReplyText('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !noteText.trim()) return;
    addInternalTicketNote(activeTicket.id, noteText.trim());
    setNoteText('');
  };

  return (
    <div className="space-y-6">
      {/* KPI Dashboard Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Open Tickets</div>
            <div className="text-xl font-bold text-rose-400 font-mono tabular-nums mt-1">{stats.open}</div>
          </div>
          <Headphones className="w-5 h-5 text-rose-400" />
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Active Escalations</div>
            <div className="text-xl font-bold text-amber-400 font-mono tabular-nums mt-1">{stats.inProgress}</div>
          </div>
          <MessageSquare className="w-5 h-5 text-amber-400" />
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Resolved SLA</div>
            <div className="text-xl font-bold text-emerald-400 font-mono tabular-nums mt-1">{stats.resolved}</div>
          </div>
          <span className="text-xs font-mono text-emerald-400">12m avg response</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ticket ID, subject, or customer email..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Categories</option>
          <option value="billing">Billing & Wire</option>
          <option value="sms_delivery">SMS Delivery</option>
          <option value="number_replacement">Number Replacement</option>
          <option value="abuse_report">Abuse Report</option>
          <option value="account_kyc">Account & KYC</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="waiting_customer">Waiting Customer</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No support tickets found"
          description="All queued customer inquiries matching this filter are cleared."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setCategoryFilter('all');
            setStatusFilter('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Ticket Queue List */}
          <div className="lg:col-span-5 space-y-2.5">
            {filtered.map((t) => {
              const isSelected = activeTicket?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-indigo-600/10 border-indigo-500/50'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-mono font-bold text-indigo-400">{t.ticketNumber}</span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                        t.priority === 'urgent'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : t.priority === 'high'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {t.priority}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white line-clamp-1">{t.subject}</div>
                  <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
                    <span>{t.userName} · {t.category.replace('_', ' ')}</span>
                    <span className="capitalize text-slate-300">{t.status.replace('_', ' ')}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Ticket Detail, Reply Interface & Internal Notes */}
          {activeTicket && (
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-indigo-400">{activeTicket.ticketNumber}</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-400 capitalize">{activeTicket.category.replace('_', ' ')}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white mt-1">{activeTicket.subject}</h3>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {activeTicket.userName} ({activeTicket.userEmail}) · Assigned to {activeTicket.assignedTo}
                  </div>
                </div>
                <select
                  value={activeTicket.status}
                  onChange={(e) =>
                    updateAdminTicketStatus(
                      activeTicket.id,
                      e.target.value as AdminSupportTicket['status']
                    )
                  }
                  className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="waiting_customer">Waiting Customer</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              {/* Conversation Messages */}
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {activeTicket.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-xl text-xs border ${
                      m.sender === 'admin'
                        ? 'bg-indigo-950/30 border-indigo-500/20 ml-6'
                        : 'bg-slate-950 border-slate-800 mr-6'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-bold text-white">{m.senderName}</span>
                      <span className="text-slate-500">{m.timestamp}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>

              {/* Public Reply Form */}
              <form onSubmit={handleSendReply} className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Public Customer Reply
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write official response to customer..."
                    className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Reply
                  </button>
                </div>
              </form>

              {/* Internal Staff Notes */}
              <div className="bg-amber-950/15 border border-amber-500/20 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <Lock className="w-3.5 h-3.5" /> Internal Admin Notes (Hidden from Customer)
                </div>
                {activeTicket.internalNotes.length === 0 ? (
                  <div className="text-[11px] text-slate-500">No internal engineering or billing notes yet.</div>
                ) : (
                  <div className="space-y-2">
                    {activeTicket.internalNotes.map((n) => (
                      <div key={n.id} className="bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 text-xs">
                        <div className="flex justify-between text-[10px] text-amber-400 font-semibold mb-0.5">
                          <span>{n.author}</span>
                          <span className="text-slate-500 font-normal">{n.timestamp}</span>
                        </div>
                        <div className="text-slate-300">{n.text}</div>
                      </div>
                    ))}
                  </div>
                )}
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Pin private staff note..."
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/30 text-xs font-semibold text-amber-300"
                  >
                    Pin Note
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
