import React, { useState } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import { Coins, Trophy, Sparkles, Save, Plus, Users } from 'lucide-react';

export const AdminReferralsSection: React.FC = () => {
  const {
    referralSettings,
    updateReferralSettings,
    bonusCampaigns,
    toggleBonusCampaign,
    addBonusCampaign,
    referralLeaderboard,
  } = useAdmin();

  const [commission, setCommission] = useState(String(referralSettings.commissionPercent));
  const [minWithdraw, setMinWithdraw] = useState(String(referralSettings.minWithdrawalUsd));
  const [signupBonus, setSignupBonus] = useState(String(referralSettings.signupBonusUsd));
  const [windowDays, setWindowDays] = useState(String(referralSettings.attributionWindowDays));
  const [frequency, setFrequency] = useState(referralSettings.payoutFrequency);

  const [campName, setCampName] = useState('');
  const [campBonus, setCampBonus] = useState('22');
  const [campMinRef, setCampMinRef] = useState('15');
  const [campReward, setCampReward] = useState('75');
  const [campEnd, setCampEnd] = useState('2026-12-31');

  const totalReferrals = referralLeaderboard.reduce((s, r) => s + r.referralsCount, 0);
  const totalVolume = referralLeaderboard.reduce((s, r) => s + r.volumeGeneratedUsd, 0);
  const totalCommissions = referralLeaderboard.reduce((s, r) => s + r.commissionEarnedUsd, 0);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateReferralSettings({
      commissionPercent: Number(commission) || 15,
      minWithdrawalUsd: Number(minWithdraw) || 25,
      signupBonusUsd: Number(signupBonus) || 2.5,
      attributionWindowDays: Number(windowDays) || 90,
      payoutFrequency: frequency,
    });
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campName.trim()) return;
    addBonusCampaign({
      name: campName.trim(),
      bonusPercent: Number(campBonus) || 20,
      minReferrals: Number(campMinRef) || 10,
      rewardUsd: Number(campReward) || 50,
      endsAt: campEnd,
      active: true,
    });
    setCampName('');
  };

  return (
    <div className="space-y-6">
      {/* Referral Statistics KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Referred Signups</div>
            <div className="text-xl font-bold text-white font-mono tabular-nums mt-1">{totalReferrals}</div>
            <div className="text-[11px] text-emerald-400 mt-0.5">Avg 53.4% deposit conversion</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Partner Gross Volume</div>
            <div className="text-xl font-bold text-emerald-400 font-mono tabular-nums mt-1">
              ${totalVolume.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">90-day attribution window</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Coins className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Commissions Paid</div>
            <div className="text-xl font-bold text-amber-400 font-mono tabular-nums mt-1">
              ${totalCommissions.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Active tier: {referralSettings.commissionPercent}%</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Trophy className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Commission Settings + Bonus Campaigns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
        >
          <h3 className="text-sm font-bold text-white">Global Commission Settings</h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Base Commission (%)</label>
              <input
                type="number"
                value={commission}
                onChange={(e) => setCommission(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Min Withdrawal ($)</label>
              <input
                type="number"
                value={minWithdraw}
                onChange={(e) => setMinWithdraw(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Invitee Bonus ($)</label>
              <input
                type="number"
                step="0.5"
                value={signupBonus}
                onChange={(e) => setSignupBonus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Cookie Window (Days)</label>
              <input
                type="number"
                value={windowDays}
                onChange={(e) => setWindowDays(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="text-xs">
            <label className="block text-slate-400 mb-1">Payout Cadence</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as 'instant' | 'weekly' | 'monthly')}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="instant">Instant Wallet Credit</option>
              <option value="weekly">Weekly Batch Settlement</option>
              <option value="monthly">Monthly Net-15 Wire</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save Commission Rules
          </button>
        </form>

        {/* Bonus Campaigns */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" /> Partner Bonus Campaigns
          </h3>
          <div className="space-y-2.5">
            {bonusCampaigns.map((c) => (
              <div
                key={c.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{c.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {c.bonusPercent}% Tier · Min {c.minReferrals} referrals · +${c.rewardUsd} milestone bonus · Ends {c.endsAt}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBonusCampaign(c.id)}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase border ${
                    c.active
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>

          {/* Quick Add Campaign */}
          <form onSubmit={handleCreateCampaign} className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-800 text-xs">
            <input
              type="text"
              required
              value={campName}
              onChange={(e) => setCampName(e.target.value)}
              placeholder="New campaign name..."
              className="sm:col-span-2 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="number"
              value={campBonus}
              onChange={(e) => setCampBonus(e.target.value)}
              placeholder="%"
              title="Bonus %"
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
            />
            <input
              type="number"
              value={campReward}
              onChange={(e) => setCampReward(e.target.value)}
              placeholder="$"
              title="Milestone reward USD"
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold inline-flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
        </div>
      </div>

      {/* Referral Leaderboard */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" /> Affiliate Referral Leaderboard
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">Rank</th>
                <th className="py-2.5 pr-4">Affiliate Partner</th>
                <th className="py-2.5 pr-4">Country</th>
                <th className="py-2.5 pr-4">Referrals</th>
                <th className="py-2.5 pr-4">Conversion</th>
                <th className="py-2.5 pr-4">Volume Generated</th>
                <th className="py-2.5 text-right">Earned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {referralLeaderboard.map((l) => (
                <tr key={l.username} className="hover:bg-slate-800/30">
                  <td className="py-3 pr-4 font-mono font-bold text-amber-400">#{l.rank}</td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-white">{l.username}</div>
                    <div className="text-[11px] text-slate-400">{l.email}</div>
                  </td>
                  <td className="py-3 pr-4 text-slate-300">{l.country}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-white">{l.referralsCount}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-indigo-400">{l.conversionRate}%</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-200">${l.volumeGeneratedUsd.toFixed(2)}</td>
                  <td className="py-3 text-right font-mono tabular-nums font-bold text-emerald-400">
                    ${l.commissionEarnedUsd.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
