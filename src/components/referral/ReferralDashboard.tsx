import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Users, Copy, Check, Gift, Wallet, Trophy, Mail, Send, X } from 'lucide-react';
import { WAITING_PAYMENT_VERIFICATION_MESSAGE } from '../../services/numberNestApi';

export const ReferralDashboard: React.FC = () => {
  const { user, copyToClipboard, fundWallet, requestWithdrawal, addToast } = useApp();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [pendingBalance] = useState(38.20);
  const [payoutNotice, setPayoutNotice] = useState<string | null>(null);

  // Invite friends state
  const [inviteEmail, setInviteEmail] = useState('');
  const [sentInvites, setSentInvites] = useState<{ email: string; sentAt: string; status: string }[]>([
    { email: 'ops@fintechlabs.de', sentAt: '2 days ago', status: 'Joined ($14.20 earned)' },
    { email: 'growth@saasstack.io', sentAt: '5 days ago', status: 'Pending Signup' },
  ]);

  // Withdrawal modal state
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [payoutMethod, setPayoutMethod] = useState<'Wallet Credit' | 'USDT (TRC-20)' | 'Bitcoin'>('Wallet Credit');
  const [payoutAddress, setPayoutAddress] = useState('');

  const referralUrl = `https://numbernest.com/r/${user.referralCode}`;

  const tiers = [
    { name: 'Bronze Partner', minRefs: 0, rate: '10%', color: 'text-amber-500' },
    { name: 'Silver Partner', minRefs: 10, rate: '15%', color: 'text-slate-200' },
    { name: 'Gold Partner', minRefs: 50, rate: '20%', color: 'text-amber-300' },
    { name: 'Diamond Partner', minRefs: 200, rate: '25%', color: 'text-indigo-400' },
  ];

  const leaderboard = [
    { rank: 1, handle: '@nexus_telecom', referrals: 412, volume: '$14,820', earned: '$3,705.00', tier: 'Diamond (25%)' },
    { rank: 2, handle: '@otp_automator', referrals: 268, volume: '$9,410', earned: '$2,352.50', tier: 'Diamond (25%)' },
    { rank: 3, handle: '@berlin_growth', referrals: 129, volume: '$4,280', earned: '$856.00', tier: 'Gold (20%)' },
    { rank: 4, handle: '@lagos_devs', referrals: 74, volume: '$2,190', earned: '$438.00', tier: 'Gold (20%)' },
    { rank: 5, handle: `@${user.username}`, referrals: 19, volume: '$948', earned: `$${user.referralEarnings.toFixed(2)}`, tier: 'Silver (15%)', isCurrentUser: true },
  ];

  const handleCopyCode = () => {
    copyToClipboard(user.referralCode, 'Referral Code Copied');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    copyToClipboard(referralUrl, 'Referral Link Copied');
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !inviteEmail.includes('@')) {
      addToast('error', 'Invalid Email', 'Please enter a valid recipient email address.');
      return;
    }
    setSentInvites((prev) => [{ email: inviteEmail.trim(), sentAt: 'Just now', status: 'Invitation Sent' }, ...prev]);
    addToast('success', 'Invitation Sent', `Referral invite emailed to ${inviteEmail.trim()}.`);
    setInviteEmail('');
  };

  const handlePayoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingBalance <= 0) return;
    const amount = pendingBalance;
    if (payoutMethod === 'Wallet Credit') {
      fundWallet(amount, 'stripe', 'USD', 'affiliate_commission_payout');
      setPayoutNotice(WAITING_PAYMENT_VERIFICATION_MESSAGE);
      return;
    }
    if (!payoutAddress.trim()) {
      addToast('error', 'Address Required', 'Please enter your external crypto wallet address.');
      return;
    }
    requestWithdrawal(amount, payoutMethod, payoutAddress);
    setPayoutNotice(WAITING_PAYMENT_VERIFICATION_MESSAGE);
    setPayoutAddress('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 mb-1">
            <Gift className="w-4 h-4" />
            <span>Lifetime Affiliate Program</span>
            <span className="text-slate-600">·</span>
            <span>Silver Tier Active (15% Commission)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Referral Rewards & Commission Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Invite businesses, agencies, and crypto traders. Earn up to 25% lifetime revenue on every number activated.
          </p>
        </div>

        {/* Quick withdraw */}
        <button
          onClick={() => setIsPayoutModalOpen(true)}
          disabled={pendingBalance <= 0}
          className={`py-2.5 px-4 text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all ${
            pendingBalance > 0
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer active:scale-95'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>Request Payout (${pendingBalance.toFixed(2)})</span>
        </button>
      </div>

      {/* Referral Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-2">
          <span className="text-xs text-slate-400">Total Commission Earned</span>
          <div className="text-3xl font-black font-mono text-emerald-400 tabular-nums">
            ${user.referralEarnings.toFixed(2)}
          </div>
          <span className="text-[11px] text-slate-500 font-mono">15% lifetime tier</span>
        </div>

        <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-2">
          <span className="text-xs text-slate-400">Ready for Payout</span>
          <div className="text-3xl font-black font-mono text-white tabular-nums">
            ${pendingBalance.toFixed(2)}
          </div>
          <span className="text-[11px] text-emerald-400">Wallet or Crypto TRC-20</span>
        </div>

        <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-2">
          <span className="text-xs text-slate-400">Total Referred Users</span>
          <div className="text-3xl font-black font-mono text-indigo-400 tabular-nums">19</div>
          <span className="text-[11px] text-slate-400">31 more to Gold Tier (20%)</span>
        </div>

        <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-2">
          <span className="text-xs text-slate-400">Conversion Rate</span>
          <div className="text-3xl font-black font-mono text-sky-400 tabular-nums">74.2%</div>
          <span className="text-[11px] text-slate-400">clicks to purchases</span>
        </div>
      </div>

      {/* Referral Levels Tier Progression */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white">Affiliate Commission Tiers</h2>
            <p className="text-xs text-slate-400">Progress from Bronze (10%) up to Diamond Partner (25%) based on active referrals</p>
          </div>
          <span className="text-xs font-mono text-indigo-400 font-semibold">Current: 19 / 50 refs to Gold</span>
        </div>

        <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div className="h-full bg-gradient-to-r from-amber-500 via-indigo-500 to-emerald-400" style={{ width: '38%' }} />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {tiers.map((tier) => {
            const isCurrent = tier.name === 'Silver Partner';
            return (
              <div
                key={tier.name}
                className={`p-3.5 rounded-xl border ${
                  isCurrent ? 'bg-indigo-600/10 border-indigo-500/50' : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-bold ${tier.color}`}>{tier.name}</span>
                  <span className="font-mono font-bold text-white">{tier.rate}</span>
                </div>
                <p className="text-[11px] text-slate-500 font-mono mt-1">{tier.minRefs}+ active users</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Share Links Card & Invite Friends */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white">Your Unique Referral Credentials</h2>
            <p className="text-xs text-slate-400">
              Share this link on YouTube, GitHub repositories, Telegram groups, or Discord servers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Direct Invitation Link</label>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                <input
                  type="text"
                  readOnly
                  value={referralUrl}
                  className="bg-transparent text-xs font-mono text-slate-200 flex-1 outline-none select-all"
                />
                <button
                  onClick={handleCopyLink}
                  className="py-1 px-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Invite Code</label>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                <input
                  type="text"
                  readOnly
                  value={user.referralCode}
                  className="bg-transparent text-xs font-mono font-bold text-white flex-1 outline-none select-all"
                />
                <button
                  onClick={handleCopyCode}
                  className="py-1 px-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-slate-800 text-xs">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
              <span className="font-bold text-indigo-400">1. Share your link</span>
              <p className="text-slate-400">Send invites to businesses, marketers, or founders.</p>
            </div>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
              <span className="font-bold text-indigo-400">2. $1.00 signup bonus</span>
              <p className="text-slate-400">Invited users receive a $1.00 trial credit on signup.</p>
            </div>
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
              <span className="font-bold text-emerald-400">3. Earn up to 25%</span>
              <p className="text-slate-400">Lifetime revenue share paid instantaneously.</p>
            </div>
          </div>
        </div>

        {/* Invite Friends Form */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Invite Friends by Email</h2>
          </div>
          <p className="text-xs text-slate-400">Send a personalized invitation with a $1.00 welcome bonus link.</p>

          <form onSubmit={handleInviteSubmit} className="flex gap-2">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="colleague@company.com"
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>

          <div className="space-y-2 pt-2">
            <div className="text-[11px] font-mono uppercase text-slate-500">Recent Invitations</div>
            {sentInvites.map((inv, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-mono text-slate-200">{inv.email}</p>
                  <p className="text-[10px] text-slate-500">{inv.sentAt}</p>
                </div>
                <span className="text-[11px] text-emerald-400 font-medium">{inv.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Affiliates Leaderboard */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-bold text-white">Global Partner Leaderboard</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">Monthly Top Affiliates</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800 font-mono">
              <tr>
                <th className="py-3 px-5">Rank</th>
                <th className="py-3 px-5">Partner Handle</th>
                <th className="py-3 px-5">Tier</th>
                <th className="py-3 px-5 text-right">Referred Users</th>
                <th className="py-3 px-5 text-right">Network Spend</th>
                <th className="py-3 px-5 text-right">Commission Earned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {leaderboard.map((row) => (
                <tr key={row.rank} className={row.isCurrentUser ? 'bg-indigo-600/10' : 'hover:bg-slate-800/30'}>
                  <td className="py-3 px-5 font-bold text-amber-400">#{row.rank}</td>
                  <td className="py-3 px-5 font-semibold text-white">
                    {row.handle}{' '}
                    {row.isCurrentUser && <span className="text-[10px] text-indigo-400 font-sans ml-1">(You)</span>}
                  </td>
                  <td className="py-3 px-5 font-sans text-slate-300">{row.tier}</td>
                  <td className="py-3 px-5 text-right text-slate-300 tabular-nums">{row.referrals}</td>
                  <td className="py-3 px-5 text-right text-slate-400 tabular-nums">{row.volume}</td>
                  <td className="py-3 px-5 text-right font-bold text-emerald-400 tabular-nums">{row.earned}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payout Modal */}
      {isPayoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <button
              onClick={() => setIsPayoutModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-1">Withdraw Affiliate Earnings</h3>
            <p className="text-xs text-slate-400 mb-4">
              Transfer <strong className="text-emerald-400 font-mono">${pendingBalance.toFixed(2)}</strong> to your spendable wallet or an external crypto wallet.
            </p>

            <form onSubmit={handlePayoutSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Payout Destination</label>
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value as typeof payoutMethod)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Wallet Credit">Instant NumberNest Wallet Credit (0% Fee)</option>
                  <option value="USDT (TRC-20)">USDT (TRC-20 External Wallet)</option>
                  <option value="Bitcoin">Bitcoin (On-Chain SegWit)</option>
                </select>
              </div>

              {payoutMethod !== 'Wallet Credit' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Destination Address</label>
                  <input
                    type="text"
                    required
                    value={payoutAddress}
                    onChange={(e) => setPayoutAddress(e.target.value)}
                    placeholder="TXYZ... / bc1..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {payoutNotice && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
                  {payoutNotice}
                </div>
              )}

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPayoutNotice(null);
                    setIsPayoutModalOpen(false);
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  {payoutNotice ? 'Close' : 'Cancel'}
                </button>
                {!payoutNotice && (
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors"
                  >
                    Confirm Payout (${pendingBalance.toFixed(2)})
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
