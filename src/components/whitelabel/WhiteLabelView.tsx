import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Globe,
  Sliders,
  DollarSign,
  Copy,
  CheckCircle2,
  ExternalLink,
  Laptop,
  Save,
} from 'lucide-react';

export const WhiteLabelView: React.FC = () => {
  const {
    whiteLabelConfig,
    updateWhiteLabelConfig,
    copyToClipboard,
    addToast,
  } = useApp();

  const [brandName, setBrandName] = useState(whiteLabelConfig.brandName);
  const [customDomain, setCustomDomain] = useState(whiteLabelConfig.customDomain);
  const [markupPercent, setMarkupPercent] = useState(whiteLabelConfig.priceMarkupPercent);
  const [accentColor, setAccentColor] = useState(whiteLabelConfig.accentColor);
  const [supportEmail, setSupportEmail] = useState(whiteLabelConfig.supportEmail);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateWhiteLabelConfig({
      brandName,
      customDomain,
      priceMarkupPercent: markupPercent,
      accentColor,
      supportEmail,
    });
    addToast('success', 'Tenant Branding Deployed', 'Your white-label portal configuration has been published.');
  };

  // Example unit economics calculation
  const sampleBasePrice = 1.00;
  const sampleResellerPrice = sampleBasePrice * (1 + markupPercent / 100);
  const sampleNetProfit = sampleResellerPrice - sampleBasePrice;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-mono font-semibold text-indigo-400 uppercase tracking-wider">
              Turnkey Reseller Engine
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            White-Label & Reseller Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Launch your own branded SMS verification service on your custom domain with automated markups.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Active Tenant: {whiteLabelConfig.monthlyActiveUsers.toLocaleString()} MAU</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Settings Form (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h2 className="text-base font-bold text-white">Brand Identity & Domain Mapping</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Brand Name</label>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. CloudScale OTP"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Custom Domain / Subdomain</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value)}
                    placeholder="verify.yourdomain.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Support Email</label>
                <input
                  type="email"
                  required
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  placeholder="support@yourbrand.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Brand Accent Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-10 h-10 rounded-xl cursor-pointer bg-slate-950 border border-slate-800 p-1"
                  />
                  <input
                    type="text"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-28 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase"
                  />
                </div>
              </div>
            </div>

            {/* Price Markup Slider */}
            <div className="pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                    Automated Profit Margin Markup
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Added on top of raw carrier wholesale costs for all retail clients.
                  </p>
                </div>
                <span className="text-base font-bold text-emerald-400 font-mono tabular-nums">
                  +{markupPercent}%
                </span>
              </div>

              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={markupPercent}
                onChange={(e) => setMarkupPercent(Number(e.target.value))}
                className="w-full accent-indigo-600 bg-slate-800 h-2 rounded-lg cursor-pointer"
              />

              {/* Unit Economics Box */}
              <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800/80 grid grid-cols-3 gap-3 text-center">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Wholesale Cost</span>
                  <p className="text-sm font-bold text-slate-300 font-mono mt-0.5 tabular-nums">
                    ${sampleBasePrice.toFixed(2)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Your Retail Price</span>
                  <p className="text-sm font-bold text-white font-mono mt-0.5 tabular-nums">
                    ${sampleResellerPrice.toFixed(2)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Your Net Margin</span>
                  <p className="text-sm font-bold text-emerald-400 font-mono mt-0.5 tabular-nums">
                    +${sampleNetProfit.toFixed(2)} / SMS
                  </p>
                </div>
              </div>
            </div>

            {/* DNS Instructions */}
            <div className="pt-4 border-t border-slate-800">
              <h3 className="text-xs font-bold text-white mb-2">DNS Configuration (CNAME Record)</h3>
              <p className="text-xs text-slate-400 mb-3">
                Point your domain host (Cloudflare, Namecheap, GoDaddy) to our automated SSL edge:
              </p>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between font-mono text-xs">
                <div>
                  <span className="text-slate-500">CNAME · </span>
                  <span className="text-indigo-400">{customDomain}</span>
                  <span className="text-slate-500"> → </span>
                  <span className="text-white">cname.numbernest.com</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard('cname.numbernest.com', 'CNAME copied')}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="py-2.5 px-6 rounded-xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-2"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save & Deploy White Label</span>
              </button>
            </div>
          </form>
        </div>

        {/* Live Client Preview (1 col) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sticky top-24">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Laptop className="w-4 h-4 text-indigo-400" />
                Client-Facing Preview
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">SSL Secure</span>
            </div>

            {/* Simulated Browser Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
              {/* Browser Address Bar */}
              <div className="px-3 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center gap-2 text-[10px] font-mono text-slate-400">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-500/80"></div>
                  <div className="w-2 h-2 rounded-full bg-amber-500/80"></div>
                  <div className="w-2 h-2 rounded-full bg-emerald-500/80"></div>
                </div>
                <span className="ml-1 text-slate-300 truncate">https://{customDomain}</span>
              </div>

              {/* Branded Web Content */}
              <div className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-bold text-xs"
                      style={{ backgroundColor: accentColor }}
                    >
                      {brandName.charAt(0)}
                    </div>
                    <span className="text-xs font-bold text-white">{brandName}</span>
                  </div>
                  <button
                    type="button"
                    className="py-1 px-2.5 rounded-md text-[10px] font-semibold text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    Buy Number
                  </button>
                </div>

                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800/80 text-center">
                  <p className="text-[11px] text-slate-300 font-medium">Instant SMS Verification</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Powered by {brandName} Telecom</p>
                  <div className="mt-3 flex items-center justify-center gap-1 text-sm font-bold text-white font-mono">
                    <span>From ${sampleResellerPrice.toFixed(2)}</span>
                    <span className="text-[10px] text-emerald-400 font-normal">/ number</span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-500 text-center">
                  Support: {supportEmail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
