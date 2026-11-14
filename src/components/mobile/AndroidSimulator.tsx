import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { WAITING_PAYMENT_VERIFICATION_MESSAGE } from '../../services/numberNestApi';
import {
  Smartphone,
  Wifi,
  Battery,
  Shield,
  Copy,
  Check,
  Send,
  Wallet,
  User,
  Home,
  MessageSquare,
  PlusCircle,
  Fingerprint,
  Bell,
  Sparkles,
  ArrowRight,
  RotateCw,
  Clock,
} from 'lucide-react';

export const AndroidSimulator: React.FC = () => {
  const {
    user,
    orders,
    countries,
    services,
    buyNumber,
    copyToClipboard,
    fundWallet,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'home' | 'buy' | 'inbox' | 'wallet' | 'profile'>('home');
  const [selectedMobileCountry, setSelectedMobileCountry] = useState(countries[0]);
  const [selectedMobileService, setSelectedMobileService] = useState(services[0]);
  const [isBiometricVerified, setIsBiometricVerified] = useState(true);
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);
  const [mobilePendingNotice, setMobilePendingNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeOrders = orders.filter((o) => o.status === 'active' || o.status === 'received');
  const latestOrder = activeOrders[0];
  const latestSMS = latestOrder?.smsList[0];

  const handleMobileBuy = () => {
    const res = buyNumber(selectedMobileCountry, selectedMobileService);
    setMobilePendingNotice(res.message || WAITING_PAYMENT_VERIFICATION_MESSAGE);
  };

  const handleCopyCode = (code: string, id: string) => {
    copyToClipboard(code, 'OTP Copied to Clipboard');
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Description & Feature List */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-400">
            <Smartphone className="w-4 h-4" />
            <span>Native Flutter Architecture</span>
            <span className="text-slate-600">·</span>
            <span>Android Version 1.0</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Designed for native Android speed & biometric security.
          </h2>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Not a generic WebView. Built from scratch with smooth 120Hz gesture physics, Firebase Cloud Messaging (FCM) push notifications, one-tap clipboard auto-fill, and fingerprint authentication.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl text-xs">
              <Fingerprint className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold">Biometric Authenticator & KeyStore</strong>
                <span className="text-slate-400">Secure hardware-backed credentials with Android BiometricPrompt API.</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl text-xs">
              <Bell className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold">Instant Push Notifications & Heads-Up Banner</strong>
                <span className="text-slate-400">Receive SMS verification codes even when the application is backgrounded.</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl text-xs">
              <Copy className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold">One-Tap Smart OTP Extraction</strong>
                <span className="text-slate-400">Regex engines automatically detect 4-to-8 digit PINs for immediate pasting into target apps.</span>
              </div>
            </div>
          </div>

          {/* Interactive controls */}
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={() => {
                if (latestSMS) {
                  setShowNotificationDrawer(true);
                } else {
                  setActiveTab('inbox');
                }
              }}
              className="py-2.5 px-4 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-sky-600/20 transition-all flex items-center gap-2"
            >
              <Bell className="w-4 h-4" />
              <span>Preview FCM Banner</span>
            </button>

            <button
              onClick={() => setIsBiometricVerified(!isBiometricVerified)}
              className="py-2.5 px-3.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-medium rounded-xl transition-colors"
            >
              Toggle Fingerprint: {isBiometricVerified ? 'Authenticated' : 'Locked'}
            </button>
          </div>
        </div>

        {/* Right Column: High-Fidelity Android Device Frame */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="relative w-[340px] h-[680px] bg-slate-950 border-[6px] border-slate-800 rounded-[44px] shadow-2xl overflow-hidden flex flex-col ring-1 ring-slate-700/50">
            {/* Android Speaker Notch & Camera Pin */}
            <div className="absolute top-0 inset-x-0 h-6 bg-slate-950 z-30 flex items-center justify-between px-6 text-[10px] text-slate-400 font-mono">
              <span>09:41</span>
              <div className="w-16 h-3.5 bg-slate-900 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-slate-950"></div>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <Wifi className="w-3 h-3" />
                <Battery className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Simulated Android Notification Heads-up Banner */}
            {showNotificationDrawer && latestSMS && (
              <div className="absolute top-8 inset-x-2.5 z-40 bg-slate-900/95 border border-sky-500/50 rounded-2xl p-3 shadow-2xl backdrop-blur-md animate-in slide-in-from-top-4 duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-md bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white">
                      N
                    </div>
                    <span className="text-[11px] font-bold text-white">NumberNest · Just now</span>
                  </div>
                  <button
                    onClick={() => setShowNotificationDrawer(false)}
                    className="text-slate-400 hover:text-white text-xs"
                  >
                    ✕
                  </button>
                </div>
                <div className="text-xs font-semibold text-sky-300 mt-1">
                  Code from {latestSMS.sender}: <span className="font-mono text-white text-sm font-bold">{latestSMS.otpCode}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    onClick={() => {
                      handleCopyCode(latestSMS.otpCode!, 'notif_copy');
                      setShowNotificationDrawer(false);
                    }}
                    className="py-1 px-2.5 bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-bold rounded-lg"
                  >
                    Copy Code
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('inbox');
                      setShowNotificationDrawer(false);
                    }}
                    className="text-[10px] text-slate-400 hover:text-white"
                  >
                    View in App
                  </button>
                </div>
              </div>
            )}

            {/* Mobile Screen Content (Based on Active Mobile Tab) */}
            <div className="flex-1 overflow-y-auto pt-7 pb-16 px-4 bg-slate-950 text-slate-100 text-xs">
              {!isBiometricVerified ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-sky-400 mx-auto">
                    <Fingerprint className="w-8 h-8" />
                  </div>
                  <h3 className="text-sm font-bold text-white">NumberNest Biometric Vault</h3>
                  <p className="text-[11px] text-slate-400">Touch fingerprint sensor to unlock wallet and numbers.</p>
                  <button
                    onClick={() => setIsBiometricVerified(true)}
                    className="py-2 px-5 bg-sky-600 text-white font-bold rounded-xl text-xs"
                  >
                    Authenticate with Touch ID
                  </button>
                </div>
              ) : activeTab === 'home' ? (
                /* TAB: HOME */
                <div className="space-y-4 pt-2">
                  {/* Top Bar inside app */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400">Good morning,</span>
                      <h4 className="text-sm font-bold text-white">{user.name}</h4>
                    </div>
                    <button
                      onClick={() => setActiveTab('wallet')}
                      className="flex items-center gap-1 py-1 px-2.5 bg-slate-900 border border-slate-800 rounded-lg text-emerald-400 font-mono font-bold text-[11px] tabular-nums"
                    >
                      <Wallet className="w-3 h-3" />
                      <span>${user.walletBalance.toFixed(2)}</span>
                    </button>
                  </div>

                  {/* Active Number Highlight if exists */}
                  {latestOrder && (
                    <div className="bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-500/30 rounded-2xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-indigo-300 font-medium">Active Number</span>
                        <span className="text-[10px] font-mono text-emerald-400">Live</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="font-mono text-sm font-bold text-white">
                          {latestOrder.phoneNumber}
                        </div>
                        <span className="text-xs">{latestOrder.country.flag}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/80">
                        <span>{latestOrder.service.name}</span>
                        <button
                          onClick={() => setActiveTab('inbox')}
                          className="text-indigo-400 font-semibold"
                        >
                          Open Inbox →
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Quick Buy Carousel */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                      <span>Quick Select Services</span>
                      <button onClick={() => setActiveTab('buy')} className="text-indigo-400 text-[10px]">
                        See all
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {services.slice(0, 4).map((srv) => (
                        <button
                          key={srv.id}
                          onClick={() => {
                            setSelectedMobileService(srv);
                            setActiveTab('buy');
                          }}
                          className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-left hover:border-indigo-500 transition-colors"
                        >
                          <div className="font-semibold text-white text-[11px]">{srv.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            from ${(selectedMobileCountry.basePrice * srv.priceMultiplier).toFixed(2)}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Android Quick Actions */}
                  <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-white">Need a new number?</div>
                      <div className="text-[10px] text-slate-400">180+ country carrier routes</div>
                    </div>
                    <button
                      onClick={() => setActiveTab('buy')}
                      className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-[10px]"
                    >
                      Buy Number
                    </button>
                  </div>
                </div>
              ) : activeTab === 'buy' ? (
                /* TAB: BUY */
                <div className="space-y-3 pt-2">
                  <h4 className="text-sm font-bold text-white">Purchase Virtual Number</h4>

                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Country</label>
                    <select
                      value={selectedMobileCountry.id}
                      onChange={(e) => {
                        const found = countries.find((c) => c.id === e.target.value);
                        if (found) setSelectedMobileCountry(found);
                      }}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white"
                    >
                      {countries.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.flag} {c.name} ({c.dialCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Service</label>
                    <select
                      value={selectedMobileService.id}
                      onChange={(e) => {
                        const found = services.find((s) => s.id === e.target.value);
                        if (found) setSelectedMobileService(found);
                      }}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1.5 text-[11px]">
                    <div className="flex justify-between text-slate-400">
                      <span>Rate:</span>
                      <span className="font-mono font-bold text-indigo-400">
                        ${(selectedMobileCountry.basePrice * selectedMobileService.priceMultiplier).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Balance:</span>
                      <span className="font-mono text-slate-200">${user.walletBalance.toFixed(2)}</span>
                    </div>
                    <div className="text-[10px] text-emerald-400 pt-1">
                      ✓ Instant refund if code does not arrive
                    </div>
                  </div>

                  <button
                    onClick={handleMobileBuy}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-md"
                  >
                    Activate Number
                  </button>

                  {mobilePendingNotice && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-200 leading-relaxed">
                      {mobilePendingNotice}
                    </div>
                  )}
                </div>
              ) : activeTab === 'inbox' ? (
                /* TAB: INBOX */
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white">SMS Inbox</h4>
                    <span className="text-[10px] text-emerald-400 font-mono">Live Sync</span>
                  </div>

                  {orders.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-xs">No active numbers</div>
                  ) : (
                    orders.slice(0, 3).map((o) => (
                      <div key={o.id} className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-white">{o.phoneNumber}</span>
                          <span className="text-xs">{o.country.flag}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 flex justify-between">
                          <span>{o.service.name}</span>
                          <span className="text-slate-500">{o.orderId}</span>
                        </div>

                        {o.smsList.length > 0 ? (
                          <div className="p-2 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-indigo-400">OTP Code:</span>
                              <button
                                onClick={() => handleCopyCode(o.smsList[0].otpCode!, o.id)}
                                className="text-[10px] text-sky-400 font-bold"
                              >
                                {copiedId === o.id ? 'Copied!' : 'Copy'}
                              </button>
                            </div>
                            <div className="font-mono font-bold text-base text-white tracking-wider">
                              {o.smsList[0].otpCode}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-[10px] text-indigo-400 pt-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                            <span>Waiting for incoming SMS...</span>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              ) : activeTab === 'wallet' ? (
                /* TAB: WALLET */
                <div className="space-y-3 pt-2">
                  <h4 className="text-sm font-bold text-white">Wallet & Top Up</h4>
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider">Balance</span>
                    <div className="text-2xl font-black font-mono text-white tabular-nums">
                      ${user.walletBalance.toFixed(2)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        fundWallet(10, 'stripe', 'USD', 'gpay_in_app_10');
                        setMobilePendingNotice(WAITING_PAYMENT_VERIFICATION_MESSAGE);
                      }}
                      className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-center hover:border-sky-500 font-bold text-xs"
                    >
                      +$10.00
                    </button>
                    <button
                      onClick={() => {
                        fundWallet(25, 'stripe', 'USD', 'gpay_in_app_25');
                        setMobilePendingNotice(WAITING_PAYMENT_VERIFICATION_MESSAGE);
                      }}
                      className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-center hover:border-sky-500 font-bold text-xs"
                    >
                      +$25.00
                    </button>
                  </div>

                  {mobilePendingNotice && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-200 leading-relaxed">
                      {mobilePendingNotice}
                    </div>
                  )}
                </div>
              ) : (
                /* TAB: PROFILE */
                <div className="space-y-3 pt-2">
                  <h4 className="text-sm font-bold text-white">Android Profile</h4>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                    <div className="font-bold text-white text-xs">{user.name}</div>
                    <div className="text-[10px] text-slate-400">{user.email}</div>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Fingerprint Login:</span>
                      <span className="text-emerald-400">Active</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">FCM Push Token:</span>
                      <span className="font-mono text-slate-400 text-[10px]">fcm_88a...92</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Android Native Bottom Navigation Bar */}
            <div className="absolute bottom-0 inset-x-0 h-14 bg-slate-900/95 border-t border-slate-800 z-30 flex items-center justify-around px-2 text-slate-400">
              <button
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-0.5 text-[10px] ${
                  activeTab === 'home' ? 'text-sky-400 font-bold' : 'hover:text-white'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </button>
              <button
                onClick={() => setActiveTab('buy')}
                className={`flex flex-col items-center gap-0.5 text-[10px] ${
                  activeTab === 'buy' ? 'text-sky-400 font-bold' : 'hover:text-white'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Buy</span>
              </button>
              <button
                onClick={() => setActiveTab('inbox')}
                className={`flex flex-col items-center gap-0.5 text-[10px] relative ${
                  activeTab === 'inbox' ? 'text-sky-400 font-bold' : 'hover:text-white'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Inbox</span>
                {activeOrders.length > 0 && (
                  <span className="absolute -top-1 right-1 w-2 h-2 rounded-full bg-emerald-400"></span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('wallet')}
                className={`flex flex-col items-center gap-0.5 text-[10px] ${
                  activeTab === 'wallet' ? 'text-sky-400 font-bold' : 'hover:text-white'
                }`}
              >
                <Wallet className="w-4 h-4" />
                <span>Wallet</span>
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex flex-col items-center gap-0.5 text-[10px] ${
                  activeTab === 'profile' ? 'text-sky-400 font-bold' : 'hover:text-white'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Profile</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
