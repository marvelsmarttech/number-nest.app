import React from 'react';
import { useApp } from '../../context/AppContext';
import { useAdmin } from '../../context/AdminContext';

export const Footer: React.FC = () => {
  const { setCurrentView, addToast } = useApp();
  const { enterAdminPortal } = useAdmin();

  return (
    <footer className="w-full border-t border-slate-800 bg-slate-950 text-slate-400 text-xs py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-12">
          {/* Brand Column */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                N
              </div>
              <span className="text-base font-bold tracking-tight text-white">NumberNest</span>
            </div>
            <p className="text-slate-400 max-w-sm text-xs leading-relaxed">
              Global virtual number infrastructure for instant SMS verification, OTP delivery, and multi-region account privacy across 180+ countries.
            </p>
            <div className="flex items-center gap-2 text-slate-500 pt-1">
              <span>99.82% Carrier Uptime</span>
              <span>·</span>
              <span>Sub-3s Delivery</span>
              <span>·</span>
              <span>Instant Auto-Refund</span>
            </div>
          </div>

          {/* Column 2: Supported Services */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Services</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setCurrentView('services')} className="hover:text-white transition-colors">WhatsApp SMS</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('services')} className="hover:text-white transition-colors">Telegram OTP</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('services')} className="hover:text-white transition-colors">Facebook OTP</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('services')} className="hover:text-white transition-colors">Google & Gmail</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('services')} className="hover:text-white transition-colors">Binance & Crypto</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('services')} className="hover:text-white transition-colors">All 1,500+ Platforms</button>
              </li>
            </ul>
          </div>

          {/* Column 3: Global Coverage */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Platform</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setCurrentView('countries')} className="hover:text-white transition-colors">180+ Country Directory</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('orders')} className="hover:text-white transition-colors">Orders & Invoices</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('enterprise')} className="hover:text-white transition-colors">Enterprise Teams</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('whitelabel')} className="hover:text-white transition-colors">White-Label Reseller</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('referral')} className="hover:text-white transition-colors">Affiliate Program (15%)</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('support')} className="hover:text-white transition-colors">24/7 Support Desk</button>
              </li>
            </ul>
          </div>

          {/* Column 4: Resources & Apps */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Resources</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setCurrentView('inbox')} className="hover:text-white transition-colors">Live SMS Inbox</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('wallet')} className="hover:text-white transition-colors">Wallet & Gateways</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('android-app')} className="hover:text-white transition-colors">Android Mobile App</button>
              </li>
              <li>
                <button onClick={() => enterAdminPortal()} className="hover:text-white transition-colors">Admin Gateway</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('pricing')} className="hover:text-white transition-colors">Volume Pricing</button>
              </li>
              <li>
                <button onClick={() => setCurrentView('blog')} className="hover:text-white transition-colors">Platform Blog</button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500">
          <p>© 2026 NumberNest Global Communications Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              onClick={() =>
                addToast(
                  'info',
                  'GDPR & Privacy Policy',
                  'NumberNest enforces strict ephemeral data hygiene. Virtual numbers and SMS payloads are never sold or shared.'
                )
              }
              className="hover:text-slate-300 transition-colors"
            >
              Privacy Policy
            </button>
            <button
              onClick={() =>
                addToast(
                  'info',
                  'Terms of Service',
                  'Virtual numbers are provisioned strictly for legitimate OTP verification, QA testing, and account privacy.'
                )
              }
              className="hover:text-slate-300 transition-colors"
            >
              Terms of Service
            </button>
            <button
              onClick={() =>
                addToast(
                  'success',
                  '100% Auto-Refund Policy',
                  'If no SMS verification code arrives within the 20-minute window, 100% of your spend is refunded automatically.'
                )
              }
              className="hover:text-slate-300 transition-colors"
            >
              Refund Guarantee
            </button>
            <button onClick={() => setCurrentView('faq')} className="hover:text-slate-300 transition-colors">
              FAQ
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
