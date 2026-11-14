import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/home/HeroSection';
import { HomeFeatures } from './components/home/HomeFeatures';
import { LiveSMSInbox } from './components/inbox/LiveSMSInbox';
import { BuyNumberModal } from './components/buy/BuyNumberModal';
import { WalletView } from './components/wallet/WalletView';
import { WalletDepositModal } from './components/wallet/WalletDepositModal';
import { AndroidSimulator } from './components/mobile/AndroidSimulator';
import { AdminPortal } from './components/admin/AdminPortal';
import { CountriesDirectory } from './components/directory/CountriesDirectory';
import { ServicesDirectory } from './components/directory/ServicesDirectory';
import { PricingMatrix } from './components/pricing/PricingMatrix';
import { ReferralDashboard } from './components/referral/ReferralDashboard';
import { BlogView } from './components/blog/BlogView';
import { FaqView } from './components/faq/FaqView';
import { ToastContainer } from './components/common/ToastContainer';
import { OrdersView } from './components/orders/OrdersView';
import { UserProfileView } from './components/profile/UserProfileView';
import { EnterpriseView } from './components/enterprise/EnterpriseView';
import { SupportCenterView } from './components/support/SupportCenterView';
import { WhiteLabelView } from './components/whitelabel/WhiteLabelView';
import { AuthModal } from './components/auth/AuthModal';
import { NotificationCenter } from './components/notifications/NotificationCenter';
import { UserDashboardView } from './components/dashboard/UserDashboardView';
import { Lock } from 'lucide-react';

const MainContent: React.FC = () => {
  const { currentView, isAuthenticated, setAuthModalMode, setIsAuthModalOpen } = useApp();

  return (
    <main className="min-h-screen">
      {currentView === 'home' && (
        <>
          <HeroSection />
          <HomeFeatures />
        </>
      )}

      {currentView === 'dashboard' && (
        isAuthenticated ? (
          <UserDashboardView />
        ) : (
          <div className="max-w-lg mx-auto px-4 py-20 text-center">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4">
              <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-white">Sign In Required</h2>
              <p className="text-xs text-slate-400">
                Sign in to access your User Dashboard, active virtual numbers, SMS feed, and wallet analytics.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode('login');
                    setIsAuthModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode('register');
                    setIsAuthModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        )
      )}

      {currentView === 'inbox' && <LiveSMSInbox />}
      {currentView === 'orders' && <OrdersView />}
      {currentView === 'profile' && (
        isAuthenticated ? (
          <UserProfileView />
        ) : (
          <div className="max-w-lg mx-auto px-4 py-20 text-center">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4">
              <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-white">Sign In Required</h2>
              <p className="text-xs text-slate-400">
                Please sign in or create an account to manage your profile, 2FA security, trusted devices, and privacy settings.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode('login');
                    setIsAuthModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode('register');
                    setIsAuthModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        )
      )}
      {currentView === 'enterprise' && <EnterpriseView />}
      {currentView === 'support' && <SupportCenterView />}
      {currentView === 'whitelabel' && <WhiteLabelView />}
      {currentView === 'countries' && <CountriesDirectory />}
      {currentView === 'services' && <ServicesDirectory />}
      {currentView === 'pricing' && <PricingMatrix />}
      {currentView === 'wallet' && <WalletView />}
      {currentView === 'android-app' && <AndroidSimulator />}
      {currentView === 'referral' && <ReferralDashboard />}
      {currentView === 'blog' && <BlogView />}
      {currentView === 'faq' && <FaqView />}

      {/* Global Modals & Notifications */}
      <BuyNumberModal />
      <WalletDepositModal />
      <AuthModal />
      <NotificationCenter />
    </main>
  );
};

const AppShell: React.FC = () => {
  const { isAdminMode } = useAdmin();

  if (isAdminMode) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
        <AdminPortal />
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar />
      <div className="flex-1">
        <MainContent />
      </div>
      <Footer />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AdminProvider>
        <AppShell />
      </AdminProvider>
    </AppProvider>
  );
}
