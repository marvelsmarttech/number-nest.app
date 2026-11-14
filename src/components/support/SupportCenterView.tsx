import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  MessageSquare,
  Plus,
  Send,
  HelpCircle,
  FileQuestion,
  Headphones,
  CheckCircle,
} from 'lucide-react';
import { SupportTicket } from '../../types';

export const SupportCenterView: React.FC = () => {
  const {
    supportTickets,
    createSupportTicket,
    sendTicketMessage,
    user,
    addToast,
  } = useApp();

  const [selectedTicketId, setSelectedTicketId] = useState<string>(
    supportTickets[0]?.id || ''
  );
  const [isNewTicketModalOpen, setIsNewTicketModalOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');

  // New ticket state
  const [newSubject, setNewSubject] = useState('');
  const [newCategory, setNewCategory] = useState<SupportTicket['category']>('sms_delivery');
  const [newPriority, setNewPriority] = useState<SupportTicket['priority']>('high');
  const [newMessage, setNewMessage] = useState('');

  const currentTicket = supportTickets.find((t) => t.id === selectedTicketId) || supportTickets[0];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !currentTicket) return;
    sendTicketMessage(currentTicket.id, chatInput.trim());
    setChatInput('');
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newMessage.trim()) {
      addToast('error', 'Incomplete', 'Please fill in subject and description.');
      return;
    }
    createSupportTicket(newSubject, newCategory, newMessage, newPriority);
    setIsNewTicketModalOpen(false);
    setNewSubject('');
    setNewMessage('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Headphones className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-mono font-semibold text-indigo-400 uppercase tracking-wider">
              24/7 Priority Telecom Support
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Support Center & Live Dispatch
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Connect directly with carrier engineers for route diagnostics, auto-refunds, and account support.
          </p>
        </div>

        <button
          onClick={() => setIsNewTicketModalOpen(true)}
          className="py-2 px-4 rounded-xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-2"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Open New Ticket</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket List (Left Column) */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col h-[650px]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 px-1">
            Active Tickets ({supportTickets.length})
          </h3>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {supportTickets.map((tkt) => {
              const isSelected = tkt.id === currentTicket?.id;
              return (
                <div
                  key={tkt.id}
                  onClick={() => setSelectedTicketId(tkt.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800 border-indigo-500/50 shadow-md'
                      : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-mono font-semibold text-indigo-400">{tkt.ticketNumber}</span>
                    <span className="text-slate-500 font-mono">{tkt.updatedAt}</span>
                  </div>

                  <h4 className="text-xs font-semibold text-white truncate mb-1.5">{tkt.subject}</h4>

                  <div className="flex items-center justify-between text-[10px]">
                    <span className={`px-2 py-0.5 rounded font-medium capitalize ${
                      tkt.status === 'open'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : tkt.status === 'in_progress'
                        ? 'bg-indigo-500/20 text-indigo-400'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {tkt.status.replace('_', ' ')}
                    </span>

                    <span className="text-slate-400 capitalize">{tkt.category.replace('_', ' ')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Chat Panel (Right 2 Columns) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[650px]">
          {currentTicket ? (
            <>
              {/* Ticket Topbar */}
              <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-indigo-400">
                      {currentTicket.ticketNumber}
                    </span>
                    <span className="text-xs font-semibold text-white truncate max-w-sm">
                      {currentTicket.subject}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Category: <span className="text-slate-400 capitalize">{currentTicket.category.replace('_', ' ')}</span> · Priority:{' '}
                    <span className="text-amber-400 uppercase font-mono">{currentTicket.priority}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-400 font-medium flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Telecom Engineer Online
                  </span>
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {currentTicket.messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-400">
                        <span className="font-semibold text-slate-300">{msg.senderName}</span>
                        <span>·</span>
                        <span className="font-mono text-[10px]">{msg.timestamp}</span>
                      </div>
                      <div
                        className={`max-w-lg p-3.5 rounded-2xl text-xs leading-relaxed ${
                          isUser
                            ? 'bg-indigo-600 text-white rounded-br-none'
                            : 'bg-slate-800 border border-slate-700/60 text-slate-200 rounded-bl-none'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 bg-slate-950/60">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type your message to carrier desk..."
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="p-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white transition-colors"
                    title="Send"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-xs">
              Select or open a ticket to start messaging.
            </div>
          )}
        </div>
      </div>

      {/* New Ticket Modal */}
      {isNewTicketModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">Open Support Ticket</h3>
            <p className="text-xs text-slate-400 mb-4">
              Our 24/7 carrier NOC team will analyze your route and respond within minutes.
            </p>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Subject</label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="e.g. WhatsApp verification OTP not received"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as SupportTicket['category'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="sms_delivery">SMS Delivery Delay</option>
                    <option value="billing">Wallet & Invoicing</option>
                    <option value="number_replacement">Number Replacement</option>
                    <option value="other">Other Inquiry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as SupportTicket['priority'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Problem Details</label>
                <textarea
                  rows={4}
                  required
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Please include order number, country, and service..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewTicketModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
