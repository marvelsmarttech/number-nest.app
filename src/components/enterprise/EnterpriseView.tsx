import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  ShieldCheck,
  Wallet,
  Activity,
  Plus,
  Trash2,
  Check,
  X,
  CreditCard,
  Building,
} from 'lucide-react';
import { TeamMember } from '../../types';

export const EnterpriseView: React.FC = () => {
  const {
    teamMembers,
    addTeamMember,
    removeTeamMember,
    updateTeamMemberRole,
    teamActivityLogs,
    fundSharedTeamWallet,
    user,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'members' | 'matrix' | 'billing' | 'audit'>('members');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isFundTeamModalOpen, setIsFundTeamModalOpen] = useState(false);
  
  // Invite form state
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamMember['role']>('developer');
  const [inviteSpendLimit, setInviteSpendLimit] = useState(500);

  // Fund team wallet state
  const [fundAmount, setFundAmount] = useState(1000);
  const [vatId, setVatId] = useState('DE309184721');
  const [autoTopUpThreshold, setAutoTopUpThreshold] = useState(200);
  const [autoTopUpAmount, setAutoTopUpAmount] = useState(1000);

  const handleExportBillingCsv = () => {
    const headers = 'Member,Email,Role,MonthlyCap,SpentThisMonth,Status\n';
    const rows = teamMembers
      .map(
        (m) =>
          `"${m.name}","${m.email}","${m.role}","${m.monthlySpendLimit}","${m.spentThisMonth}","${m.status}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NumberNest_Enterprise_Statement_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    addToast('success', 'Statement Exported', 'Consolidated corporate billing CSV downloaded.');
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail) {
      addToast('error', 'Missing Information', 'Please provide a name and email.');
      return;
    }
    addTeamMember(inviteName, inviteEmail, inviteRole, inviteSpendLimit);
    setIsInviteModalOpen(false);
    setInviteName('');
    setInviteEmail('');
  };

  const handleFundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fundSharedTeamWallet(fundAmount);
    setIsFundTeamModalOpen(false);
  };

  const permissionsMatrix = [
    { feature: 'Purchase Virtual Numbers', owner: true, admin: true, developer: true, finance: false, auditor: false },
    { feature: 'View Live SMS & OTP Codes', owner: true, admin: true, developer: true, finance: false, auditor: true },
    { feature: 'Manage Workspace Security Controls', owner: true, admin: true, developer: true, finance: false, auditor: false },
    { feature: 'Fund Shared Wallet & Gateways', owner: true, admin: true, developer: false, finance: true, auditor: false },
    { feature: 'Download Invoices & Statements', owner: true, admin: true, developer: false, finance: true, auditor: true },
    { feature: 'Invite / Suspend Team Members', owner: true, admin: true, developer: false, finance: false, auditor: false },
    { feature: 'Adjust Per-Member Spend Caps', owner: true, admin: false, developer: false, finance: true, auditor: false },
    { feature: 'View Comprehensive Audit Logs', owner: true, admin: true, developer: false, finance: true, auditor: true },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-mono font-semibold text-indigo-400 uppercase tracking-wider">
              Enterprise Workspace
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            BuildScale Cloud Systems
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Centralized team management, shared prepaid balance, role-based access control, and compliance logs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsFundTeamModalOpen(true)}
            className="py-2 px-3.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-emerald-400 transition-colors flex items-center gap-2"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Fund Corporate Pool</span>
          </button>
          <button
            onClick={() => setIsInviteModalOpen(true)}
            className="py-2 px-4 rounded-xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Invite Member</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Corporate Shared Wallet</span>
            <Wallet className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white font-mono mt-2 tabular-nums">
            ${user.walletBalance.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Auto-top up active at $200</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Team Members</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold text-white font-mono mt-2 tabular-nums">
            {teamMembers.length} seats
          </p>
          <p className="text-[11px] text-slate-500 mt-1">10 seat license (Tier 1)</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Spent This Month</span>
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-white font-mono mt-2 tabular-nums">
            ${teamMembers.reduce((acc, m) => acc + m.spentThisMonth, 0).toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">1,248 verification OTPs</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Compliance & Audit</span>
            <ShieldCheck className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-400 font-mono mt-2 tabular-nums">
            SOC-2 Type II
          </p>
          <p className="text-[11px] text-slate-500 mt-1">GDPR & ISO-27001 verified</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-800 pb-3 mb-6 text-xs font-medium">
        <button
          onClick={() => setActiveTab('members')}
          className={`py-2 px-3.5 rounded-xl transition-colors ${
            activeTab === 'members'
              ? 'bg-indigo-600 text-white font-semibold'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          Team Members ({teamMembers.length})
        </button>

        <button
          onClick={() => setActiveTab('matrix')}
          className={`py-2 px-3.5 rounded-xl transition-colors ${
            activeTab === 'matrix'
              ? 'bg-indigo-600 text-white font-semibold'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          Permissions Matrix (RBAC)
        </button>

        <button
          onClick={() => setActiveTab('billing')}
          className={`py-2 px-3.5 rounded-xl transition-colors ${
            activeTab === 'billing'
              ? 'bg-indigo-600 text-white font-semibold'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          Team Billing & Invoices
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`py-2 px-3.5 rounded-xl transition-colors ${
            activeTab === 'audit'
              ? 'bg-indigo-600 text-white font-semibold'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          Activity Audit Logs
        </button>
      </div>

      {/* Tab: Team Members */}
      {activeTab === 'members' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800 font-mono">
                <tr>
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Assigned Role</th>
                  <th className="py-3 px-4">Monthly Cap</th>
                  <th className="py-3 px-4">Spent (Month)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {teamMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold flex items-center justify-center text-xs shrink-0">
                          {member.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{member.name}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{member.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <select
                        value={member.role}
                        disabled={member.role === 'owner'}
                        onChange={(e) =>
                          updateTeamMemberRole(member.id, e.target.value as TeamMember['role'])
                        }
                        className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white capitalize focus:outline-none focus:border-indigo-500"
                      >
                        <option value="owner">Owner</option>
                        <option value="admin">Admin</option>
                        <option value="developer">Developer</option>
                        <option value="finance">Finance</option>
                        <option value="auditor">Auditor</option>
                      </select>
                    </td>

                    <td className="py-3 px-4 font-mono text-slate-300 tabular-nums">
                      ${member.monthlySpendLimit.toLocaleString()}
                    </td>

                    <td className="py-3 px-4">
                      <div className="w-32">
                        <div className="flex justify-between text-[10px] font-mono mb-1">
                          <span className="text-slate-300 tabular-nums">${member.spentThisMonth}</span>
                          <span className="text-slate-500">
                            {Math.round((member.spentThisMonth / member.monthlySpendLimit) * 100)}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-indigo-500 h-1.5 rounded-full"
                            style={{
                              width: `${Math.min(100, (member.spentThisMonth / member.monthlySpendLimit) * 100)}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-medium capitalize ${
                        member.status === 'active' ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${member.status === 'active' ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                        {member.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      {member.role !== 'owner' && (
                        <button
                          onClick={() => removeTeamMember(member.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                          title="Revoke member access"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Tab: Permissions Matrix */}
      {activeTab === 'matrix' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-slate-950/40">
            <h3 className="text-sm font-bold text-white">Role-Based Access Control (RBAC)</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Granular permission matrix enforced across all Enterprise workspace seats and team controls.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800 font-mono">
                <tr>
                  <th className="py-3 px-4">Workspace Permission Scope</th>
                  <th className="py-3 px-4 text-center">Owner</th>
                  <th className="py-3 px-4 text-center">Admin</th>
                  <th className="py-3 px-4 text-center">Developer</th>
                  <th className="py-3 px-4 text-center">Finance</th>
                  <th className="py-3 px-4 text-center">Auditor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {permissionsMatrix.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/20">
                    <td className="py-3 px-4 font-medium text-slate-200">{row.feature}</td>
                    <td className="py-3 px-4 text-center">
                      <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      {row.admin ? (
                        <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-slate-600 mx-auto" />
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {row.developer ? (
                        <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-slate-600 mx-auto" />
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {row.finance ? (
                        <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-slate-600 mx-auto" />
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {row.auditor ? (
                        <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-slate-600 mx-auto" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Team Billing */}
      {activeTab === 'billing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">Enterprise Plan & Auto-Top-Up</h3>
                <p className="text-xs text-slate-400 mt-0.5">Scale Tier · Dedicated SMPP Trunk & 99.99% SLA</p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400">ACTIVE CONTRACT</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Corporate VAT / Tax ID</label>
                <input
                  type="text"
                  value={vatId}
                  onChange={(e) => setVatId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Billing Contact</label>
                <input
                  type="email"
                  readOnly
                  value={user.email}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-400 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Auto-Replenish Threshold ($)</label>
                <input
                  type="number"
                  min="50"
                  value={autoTopUpThreshold}
                  onChange={(e) => setAutoTopUpThreshold(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Auto-Charge Amount ($)</label>
                <input
                  type="number"
                  min="100"
                  value={autoTopUpAmount}
                  onChange={(e) => setAutoTopUpAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleExportBillingCsv}
                className="py-2 px-4 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors"
              >
                Export Consolidated CSV
              </button>
              <button
                type="button"
                onClick={() =>
                  addToast(
                    'success',
                    'Billing Policy Saved',
                    `VAT ID ${vatId} & auto-top-up ($${autoTopUpAmount} below $${autoTopUpThreshold}) saved.`
                  )
                }
                className="py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors"
              >
                Save Billing Rules
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Department Allocation Summary</h3>
            <div className="space-y-3">
              {teamMembers.map((m) => (
                <div key={m.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-white">{m.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono uppercase">{m.role}</p>
                  </div>
                  <div className="text-right font-mono">
                    <p className="text-emerald-400 font-bold tabular-nums">${m.spentThisMonth.toFixed(2)}</p>
                    <p className="text-[10px] text-slate-500">Cap: ${m.monthlySpendLimit}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Audit Logs */}
      {activeTab === 'audit' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-slate-950/40">
            <h3 className="text-sm font-bold text-white">Immutable Audit Trail</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Every sensitive action is cryptographically signed and stored in audit ledger.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800 font-mono">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Operator</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4 text-right">Source IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {teamActivityLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-slate-400 font-sans">{log.timestamp}</td>
                    <td className="py-3 px-4 text-white font-semibold font-sans">{log.memberName}</td>
                    <td className="py-3 px-4 text-indigo-400 font-sans font-medium">{log.action}</td>
                    <td className="py-3 px-4 text-slate-300 font-sans">{log.details}</td>
                    <td className="py-3 px-4 text-right text-slate-400">{log.ipAddress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite Member Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <button
              onClick={() => setIsInviteModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-1">Invite Team Member</h3>
            <p className="text-xs text-slate-400 mb-4">
              Collaborator will receive an invitation email with access to the corporate pool.
            </p>

            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Member Name</label>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Rachel Chen"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Work Email</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="rachel@buildscale.io"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Role</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as TeamMember['role'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="developer">Developer</option>
                    <option value="admin">Admin</option>
                    <option value="finance">Finance</option>
                    <option value="auditor">Auditor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Monthly Limit ($)</label>
                  <input
                    type="number"
                    min="50"
                    step="50"
                    value={inviteSpendLimit}
                    onChange={(e) => setInviteSpendLimit(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fund Corporate Pool Modal */}
      {isFundTeamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <button
              onClick={() => setIsFundTeamModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-1">Deposit to Corporate Pool</h3>
            <p className="text-xs text-slate-400 mb-4">
              Submit a prepaid top-up request for shared team seats. Payment verification will occur through the backend before this transaction is completed.
            </p>

            <form onSubmit={handleFundSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Amount (USD)</label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {[500, 1000, 2500].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setFundAmount(amt)}
                      className={`py-2 rounded-xl border text-xs font-mono font-bold ${
                        fundAmount === amt
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'border-slate-800 bg-slate-950 text-slate-300'
                      }`}
                    >
                      ${amt}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min="100"
                  value={fundAmount}
                  onChange={(e) => setFundAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFundTeamModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors"
                >
                  Confirm Deposit (${fundAmount})
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
