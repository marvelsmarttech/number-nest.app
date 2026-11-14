import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAdmin } from '../../context/AdminContext';
import { TRANSLATIONS } from '../../i18n/translations';
import {
  Wallet,
  Smartphone,
  Shield,
  Inbox,
  ChevronDown,
  Bell,
  User,
  Building,
  Headphones,
  Sparkles,
  ShoppingBag,
  Globe,
  Coins,
  LogOut,
  CheckCircle2,
  LayoutDashboard,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    user,
    setIsBuyModalOpen,
    setIsWalletModalOpen,
    activeNumberCount,
    unreadNotificationCount,
    setIsNotificationOpen,
    setIsAuthModalOpen,
    setAuthModalMode,
    language,
    setLanguage,
    isAuthenticated,
    logout,
    resendVerificationEmail,
  } = useApp();
  const { enterAdminPortal } = useAdmin();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);

  const t = TRANSLATIONS[language];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-16">
          {/* Zone 1: Single text element wordmark */}
          <button
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-2.5 text-left focus:outline-none group shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
              N
            </div>
            <span className="text-lg font-bold tracking-tight text-white whitespace-nowrap">
              NumberNest
            </span>
          </button>

          {/* Zone 2: 4-5 clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
            {isAuthenticated && (
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`hidden lg:inline-block hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                  currentView === 'dashboard' ? 'text-white font-semibold' : ''
                }`}
              >
                Dashboard
              </button>
            )}
            <button
              onClick={() => setCurrentView('countries')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                currentView === 'countries' ? 'text-white font-semibold' : ''
              }`}
            >
              {t.nav.countries}
            </button>
            <button
              onClick={() => setCurrentView('services')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                currentView === 'services' ? 'text-white font-semibold' : ''
              }`}
            >
              {t.nav.services}
            </button>
            <button
              onClick={() => setCurrentView('pricing')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                currentView === 'pricing' ? 'text-white font-semibold' : ''
              }`}
            >
              {t.nav.pricing}
            </button>
            <button
              onClick={() => setCurrentView('android-app')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                currentView === 'android-app' ? 'text-indigo-400 font-semibold' : ''
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{t.nav.androidApp}</span>
            </button>
          </nav>

          {/* Zone 3: 1 primary action with subtle workspace switch */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Language Switcher */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors flex items-center gap-1 text-xs font-mono uppercase"
                title="Change language"
              >
                <Globe className="w-3.5 h-3.5 text-slate-400" />
                <span>{language}</span>
              </button>

              {isLangDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-32 py-1 bg-slate-900 border border-slate-800 rounded-xl shadow-xl z-50 text-xs"
                  onClick={() => setIsLangDropdownOpen(false)}
                >
                  <button
                    onClick={() => setLanguage('en')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-200"
                  >
                    English (US)
                  </button>
                  <button
                    onClick={() => setLanguage('fr')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-200"
                  >
                    Français
                  </button>
                  <button
                    onClick={() => setLanguage('es')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-200"
                  >
                    Español
                  </button>
                  <button
                    onClick={() => setLanguage('ar')}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-200"
                  >
                    العربية (RTL)
                  </button>
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => setIsNotificationOpen(true)}
              className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              )}
            </button>

            {/* Workspace & Portal Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
                className="flex items-center gap-2 py-1.5 px-2.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
                title="Switch portal view"
              >
                {currentView === 'dashboard' && <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />}
                {currentView === 'inbox' && <Inbox className="w-3.5 h-3.5 text-indigo-400" />}
                {currentView === 'orders' && <ShoppingBag className="w-3.5 h-3.5 text-sky-400" />}
                {currentView === 'wallet' && <Wallet className="w-3.5 h-3.5 text-emerald-400" />}
                {currentView === 'profile' && <User className="w-3.5 h-3.5 text-purple-400" />}
                {currentView === 'enterprise' && <Building className="w-3.5 h-3.5 text-indigo-400" />}
                {currentView === 'support' && <Headphones className="w-3.5 h-3.5 text-pink-400" />}
                {currentView === 'whitelabel' && <Sparkles className="w-3.5 h-3.5 text-amber-400" />}
                {currentView === 'android-app' && <Smartphone className="w-3.5 h-3.5 text-sky-400" />}
                {currentView === 'referral' && <Coins className="w-3.5 h-3.5 text-yellow-400" />}

                <span className="capitalize">
                  {currentView === 'dashboard'
                    ? 'Dashboard'
                    : currentView === 'inbox'
                    ? 'Live Inbox'
                    : currentView === 'orders'
                    ? 'Orders'
                    : currentView === 'wallet'
                    ? 'Wallet'
                    : currentView === 'profile'
                    ? 'Profile'
                    : currentView === 'enterprise'
                    ? 'Enterprise'
                    : currentView === 'support'
                    ? 'Support'
                    : currentView === 'whitelabel'
                    ? 'White Label'
                    : currentView === 'android-app'
                    ? 'App Sim'
                    : currentView === 'referral'
                    ? 'Referrals'
                    : 'Portals'}
                </span>

                {activeNumberCount > 0 && currentView !== 'inbox' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                )}
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </button>

              {isSwitcherOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 py-1.5 bg-slate-900 border border-slate-800 rounded-xl shadow-xl z-50 text-xs"
                  onClick={() => setIsSwitcherOpen(false)}
                >
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Client & Messaging
                  </div>
                  <button
                    onClick={() => setCurrentView('dashboard')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition-colors font-medium"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" /> Dashboard Overview
                  </button>
                  <button
                    onClick={() => setCurrentView('inbox')}
                    className="w-full text-left px-3 py-2 flex items-center justify-between text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Inbox className="w-3.5 h-3.5 text-indigo-400" /> Live SMS Inbox
                    </span>
                    {activeNumberCount > 0 && (
                      <span className="font-mono text-[11px] text-emerald-400 tabular-nums">
                        {activeNumberCount} active
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setCurrentView('orders')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-sky-400" /> Order History & Invoices
                  </button>

                  <button
                    onClick={() => setCurrentView('wallet')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    <Wallet className="w-3.5 h-3.5 text-emerald-400" /> Wallet & Gateways
                  </button>

                  <div className="border-t border-slate-800 my-1"></div>
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Enterprise & Reseller
                  </div>

                  <button
                    onClick={() => setCurrentView('enterprise')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    <Building className="w-3.5 h-3.5 text-indigo-400" /> Enterprise Workspace
                  </button>

                  <button
                    onClick={() => setCurrentView('whitelabel')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> White-Label Reseller
                  </button>

                  <button
                    onClick={() => setCurrentView('support')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    <Headphones className="w-3.5 h-3.5 text-pink-400" /> 24/7 Support Desk
                  </button>

                  <button
                    onClick={() => setCurrentView('referral')}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    <Coins className="w-3.5 h-3.5 text-yellow-400" /> Affiliate 15% Rewards
                  </button>

                  <div className="border-t border-slate-800 my-1"></div>
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Platform & Admin
                  </div>

                  <button
                    onClick={() => enterAdminPortal()}
                    className="w-full text-left px-3 py-2 flex items-center gap-2 text-amber-300 hover:bg-slate-800 transition-colors font-medium"
                  >
                    <Shield className="w-3.5 h-3.5 text-amber-400" /> Enterprise Admin Portal
                  </button>
                </div>
              )}
            </div>

            {/* Wallet balance quick button */}
            <button
              onClick={() => setIsWalletModalOpen(true)}
              className="hidden lg:flex items-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-800 transition-colors tabular-nums"
              title="Click to add funds"
            >
              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              <span>${user.walletBalance.toFixed(2)}</span>
            </button>

            {/* User Profile / Auth Button */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsAccountDropdownOpen((prev) => !prev)}
                  className="p-1 rounded-lg border border-slate-800 hover:border-indigo-500 transition-colors relative"
                  title="Account Menu"
                >
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-7 h-7 rounded-md object-cover"
                  />
                  {!user.emailVerified && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-slate-950" />
                  )}
                </button>

                {isAccountDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 py-1.5 bg-slate-900 border border-slate-800 rounded-xl shadow-xl z-50 text-xs"
                    onClick={() => setIsAccountDropdownOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-slate-800">
                      <div className="font-semibold text-white truncate">{user.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                    </div>
                    {!user.emailVerified && (
                      <button
                        onClick={() => {
                          resendVerificationEmail();
                          setAuthModalMode('verify');
                          setIsAuthModalOpen(true);
                        }}
                        className="w-full text-left px-3 py-2 flex items-center gap-2 text-amber-300 hover:bg-slate-800 transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Verify Email Address</span>
                      </button>
                    )}
                    <button
                      onClick={() => setCurrentView('dashboard')}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition-colors font-medium"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Dashboard Overview</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('profile')}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Profile, Security & Privacy</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('wallet')}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition-colors"
                    >
                      <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Wallet (${user.walletBalance.toFixed(2)})</span>
                    </button>
                    <div className="border-t border-slate-800 my-1"></div>
                    <button
                      onClick={logout}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 text-red-400 hover:bg-slate-800 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="py-1.5 px-3 text-xs font-medium text-slate-300 hover:text-white border border-slate-800 rounded-lg hover:bg-slate-900 transition-colors"
              >
                Sign In
              </button>
            )}

            {/* Primary Action Button */}
            <button
              onClick={() => setIsBuyModalOpen(true)}
              className="py-2 px-3.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm hover:shadow-indigo-500/25 transition-all whitespace-nowrap shrink-0 active:scale-95"
            >
              Buy Number
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-slate-400 hover:text-white p-1"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-950 px-4 py-3 space-y-2 text-sm font-medium">
          <button
            onClick={() => { setCurrentView('dashboard'); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            Dashboard Overview
          </button>
          <button
            onClick={() => { setCurrentView('countries'); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-slate-300 hover:text-white"
          >
            Countries (180+)
          </button>
          <button
            onClick={() => { setCurrentView('services'); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-slate-300 hover:text-white"
          >
            Services & Platforms
          </button>
          <button
            onClick={() => { setCurrentView('inbox'); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-slate-300 hover:text-white flex items-center justify-between"
          >
            <span>Live SMS Inbox</span>
            {activeNumberCount > 0 && (
              <span className="text-xs text-emerald-400 tabular-nums">{activeNumberCount} active</span>
            )}
          </button>
          <button
            onClick={() => { setCurrentView('orders'); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-slate-300 hover:text-white"
          >
            Order Management & Invoices
          </button>
          <button
            onClick={() => { setCurrentView('profile'); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-slate-300 hover:text-white"
          >
            Profile & Security (2FA)
          </button>
          <button
            onClick={() => { setCurrentView('enterprise'); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-indigo-400 hover:text-indigo-300"
          >
            Enterprise Team Workspace
          </button>
          <button
            onClick={() => { setCurrentView('whitelabel'); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-amber-400 hover:text-amber-300"
          >
            White-Label Reseller Portal
          </button>
          <button
            onClick={() => { setCurrentView('support'); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-pink-400 hover:text-pink-300"
          >
            Support Center & Live Chat
          </button>
          <button
            onClick={() => { setCurrentView('wallet'); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-emerald-400 hover:text-emerald-300"
          >
            Wallet (${user.walletBalance.toFixed(2)})
          </button>
          <button
            onClick={() => { enterAdminPortal(); setIsMenuOpen(false); }}
            className="block w-full text-left py-2 text-amber-400 hover:text-amber-300"
          >
            Enterprise Admin Portal
          </button>
        </div>
      )}
    </header>
  );
};
