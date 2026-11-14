import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  Shield,
  Smartphone,
  Download,
  Trash2,
  Check,
  Moon,
  Sun,
  Laptop,
  History,
  Lock,
  Globe,
  Bell,
  LogOut,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Edit3,
  Copy,
  Server,
  Monitor,
  Sliders,
  X,
} from 'lucide-react';

export const UserProfileView: React.FC = () => {
  const {
    user,
    orders,
    transactions,
    updateUserProfile,
    updatePrivacySettings,
    changePassword,
    terminateSession,
    toggleTrustedSession,
    renameSession,
    revokeAllTrustedDevices,
    terminateAllOtherSessions,
    exportUserData,
    deleteAccount,
    toggleTwoFactor,
    enableTwoFactorWithSetup,
    regenerateRecoveryCodes,
    resendVerificationEmail,
    setIsAuthModalOpen,
    setAuthModalMode,
    setLanguage,
    setTheme,
    logout,
    copyToClipboard,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'devices' | 'notifications' | 'privacy'>('profile');
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const defaultAvatar = '/src/assets/images/avatar_engineer_user_1794490725626.jpg';
  const presetAvatars = [
    defaultAvatar,
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=160&q=80',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&q=80',
  ];

  // Profile edit fields
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [country, setCountry] = useState(user.country);
  const [currCurrency, setCurrCurrency] = useState(user.preferredCurrency);

  useEffect(() => {
    setName(user.name);
    setUsername(user.username);
    setEmail(user.email);
    setPhone(user.phone);
    setCountry(user.country);
    setCurrCurrency(user.preferredCurrency);
  }, [user.name, user.username, user.email, user.phone, user.country, user.preferredCurrency]);

  // Password change fields
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwdFields, setShowPwdFields] = useState(false);

  // Security modals & filters
  const [show2FASetupModal, setShow2FASetupModal] = useState(false);
  const [setup2FACode, setSetup2FACode] = useState('');
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'success' | '2fa_prompt' | 'failed'>('all');

  // Device filters & rename
  const [deviceFilter, setDeviceFilter] = useState<'all' | 'active' | 'trusted'>('all');
  const [renamingSessionId, setRenamingSessionId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // Delete confirm modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      addToast('error', 'Image Too Large', 'Please choose an image smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateUserProfile({ avatarUrl: reader.result });
        setShowAvatarPicker(false);
        addToast('success', 'Avatar Updated', 'Your custom profile photo is live.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: name.trim() || user.name,
      username: username.trim() || user.username,
      email: email.trim() || user.email,
      phone: phone.trim(),
      country: country.trim(),
      preferredCurrency: currCurrency,
    });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword) {
      addToast('error', 'Current Password Required', 'Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      addToast('error', 'Weak Password', 'New password must have at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('error', 'Mismatch', 'New passwords do not match.');
      return;
    }
    const ok = changePassword(oldPassword, newPassword);
    if (ok) {
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const handleComplete2FASetup = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = enableTwoFactorWithSetup(setup2FACode);
    if (ok) {
      setSetup2FACode('');
      setShow2FASetupModal(false);
      setShowRecoveryModal(true);
    }
  };

  const handleDownloadRecoveryCodes = () => {
    const content = [
      'NumberNest Two-Factor Authentication Recovery Codes',
      `Account: ${user.email}`,
      `Generated: ${new Date().toISOString()}`,
      '',
      ...user.recoveryCodes.map((c, idx) => `${idx + 1}. ${c}`),
      '',
      'Each recovery code can only be used once. Store securely.',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `numbernest-recovery-codes-${user.username}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('success', 'Recovery Codes Downloaded', 'Backup codes saved to text file.');
  };

  const filteredHistory = user.loginHistory.filter((item) =>
    historyFilter === 'all' ? true : item.status === historyFilter
  );

  const trustedCount = user.sessions.filter((s) => s.trusted).length;
  const filteredSessions = user.sessions.filter((s) => {
    if (deviceFilter === 'trusted') return s.trusted;
    if (deviceFilter === 'active') return s.isCurrent || s.lastActive.includes('Now') || s.lastActive.includes('hour');
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Account Settings & Security
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your personal identity, two-factor authentication, active devices, and privacy controls.
          </p>
        </div>

        {!user.emailVerified && (
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-amber-200">Email unverified</span>
            <button
              type="button"
              onClick={() => {
                resendVerificationEmail();
                setAuthModalMode('verify');
                setIsAuthModalOpen(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 transition-colors"
            >
              Verify Now
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Nav Tabs */}
        <div className="lg:col-span-1 space-y-1">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-4 text-center">
            <div className="relative w-20 h-20 mx-auto mb-3">
              <img
                src={user.avatarUrl || defaultAvatar}
                alt={user.name}
                className="w-full h-full rounded-2xl object-cover border-2 border-indigo-500/30"
              />
              <button
                type="button"
                onClick={() => setShowAvatarPicker((prev) => !prev)}
                className="absolute -bottom-1 -right-1 p-1.5 bg-indigo-600 rounded-lg text-white shadow hover:bg-indigo-500 transition-colors"
                title="Change Avatar"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
            {showAvatarPicker && (
              <div className="mb-3 p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2.5 text-left">
                <div className="text-[11px] font-semibold text-slate-300">Select Preset or Upload</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {presetAvatars.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        updateUserProfile({ avatarUrl: url });
                        setShowAvatarPicker(false);
                      }}
                      className={`rounded-lg overflow-hidden border ${
                        user.avatarUrl === url ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-800'
                      }`}
                    >
                      <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-9 object-cover" />
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <label className="flex-1 text-center py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-indigo-400 cursor-pointer transition-colors">
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      updateUserProfile({ avatarUrl: defaultAvatar });
                      setShowAvatarPicker(false);
                    }}
                    className="px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-400 hover:text-white"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
            <h3 className="text-sm font-bold text-white">{user.name}</h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">@{user.username}</p>
            <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px]">
              {user.emailVerified ? (
                <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3 h-3" /> Verified Account
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                  <AlertTriangle className="w-3 h-3" /> Unverified Email
                </span>
              )}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Balance:</span>
              <span className="font-bold text-emerald-400 font-mono tabular-nums">${user.walletBalance.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-colors ${
              activeTab === 'profile'
                ? 'bg-indigo-600 text-white font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile Details</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-colors ${
              activeTab === 'security'
                ? 'bg-indigo-600 text-white font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Security & 2FA</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('devices')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-colors ${
              activeTab === 'devices'
                ? 'bg-indigo-600 text-white font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Devices & Sessions</span>
            <span className="ml-auto text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">
              {user.sessions.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('notifications')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-colors ${
              activeTab === 'notifications'
                ? 'bg-indigo-600 text-white font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Notification Settings</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-colors ${
              activeTab === 'privacy'
                ? 'bg-indigo-600 text-white font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Privacy & Settings</span>
          </button>

          <div className="pt-4 border-t border-slate-800 space-y-1">
            <button
              type="button"
              onClick={exportUserData}
              className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900 flex items-center gap-2.5 transition-colors"
            >
              <Download className="w-4 h-4 text-sky-400" />
              <span>Export User Data (JSON)</span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 flex items-center gap-2.5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDeleteConfirmText('');
                setShowDeleteModal(true);
              }}
              className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 flex items-center gap-2.5 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>

        {/* Right Tab Content */}
        <div className="lg:col-span-3">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">Personal Information</h2>
                <p className="text-xs text-slate-400 mt-0.5">Update your display name, handle, locale preferences, and contact details.</p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-slate-300">Email Address</label>
                      {user.emailVerified ? (
                        <span className="text-[11px] text-emerald-400 font-medium inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            resendVerificationEmail();
                            setAuthModalMode('verify');
                            setIsAuthModalOpen(true);
                          }}
                          className="text-[11px] text-amber-400 hover:text-amber-300 font-medium"
                        >
                          Verify / Resend Code &rarr;
                        </button>
                      )}
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Phone Number (Fallback)</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Country / Residence</label>
                    <input
                      type="text"
                      list="country-suggestions"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <datalist id="country-suggestions">
                      <option value="United States" />
                      <option value="United Kingdom" />
                      <option value="Canada" />
                      <option value="Germany" />
                      <option value="France" />
                      <option value="Nigeria" />
                      <option value="United Arab Emirates" />
                      <option value="Singapore" />
                      <option value="India" />
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Preferred Currency</label>
                    <select
                      value={currCurrency}
                      onChange={(e) => setCurrCurrency(e.target.value as 'USD' | 'EUR' | 'GBP' | 'NGN' | 'USDT')}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="USD">USD ($) · United States Dollar</option>
                      <option value="EUR">EUR (€) · Euro</option>
                      <option value="GBP">GBP (£) · British Pound</option>
                      <option value="NGN">NGN (₦) · Nigerian Naira</option>
                      <option value="USDT">USDT · Tether USD TRC20</option>
                    </select>
                  </div>
                </div>

                {/* Preferences: Language & Theme */}
                <div className="pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-indigo-400" />
                        Preferred Language
                      </span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setLanguage('en')}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium transition-colors ${
                          user.preferredLanguage === 'en'
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        English (US)
                      </button>
                      <button
                        type="button"
                        onClick={() => setLanguage('fr')}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium transition-colors ${
                          user.preferredLanguage === 'fr'
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        Français
                      </button>
                      <button
                        type="button"
                        onClick={() => setLanguage('es')}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium transition-colors ${
                          user.preferredLanguage === 'es'
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        Español
                      </button>
                      <button
                        type="button"
                        onClick={() => setLanguage('ar')}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium transition-colors ${
                          user.preferredLanguage === 'ar'
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        العربية (RTL)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Theme Selection</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setTheme('dark')}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                          user.theme === 'dark'
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5" />
                        <span>Dark</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('light')}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                          user.theme === 'light'
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Sun className="w-3.5 h-3.5" />
                        <span>Light</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('system')}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                          user.theme === 'system'
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Laptop className="w-3.5 h-3.5" />
                        <span>System</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="py-2.5 px-6 rounded-xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              {/* 2FA Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Two-Factor Authentication (2FA)</h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-lg">
                        Protects your wallet, withdrawals, and number activations by requiring a 6-digit TOTP code on login.
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                          user.twoFactorEnabled ? 'text-emerald-400' : 'text-amber-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.twoFactorEnabled ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                          {user.twoFactorEnabled ? 'Active (Authenticator App)' : 'Disabled (Not Recommended)'}
                        </span>
                        {user.twoFactorEnabled && (
                          <button
                            type="button"
                            onClick={() => setShowRecoveryModal(true)}
                            className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300"
                          >
                            View Backup Recovery Codes ({user.recoveryCodes.length})
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {user.twoFactorEnabled ? (
                      <button
                        type="button"
                        onClick={toggleTwoFactor}
                        className="py-2 px-4 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                      >
                        Disable 2FA
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSetup2FACode('');
                          setShow2FASetupModal(true);
                        }}
                        className="py-2 px-4 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
                      >
                        Setup 2FA Authenticator
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Password Change Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-indigo-400" />
                    <h3 className="text-sm font-bold text-white">Change Account Password</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-slate-400">
                      Last updated: <span className="text-slate-200 font-medium">{user.passwordLastChangedAt}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowPwdFields((prev) => !prev)}
                      className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
                    >
                      {showPwdFields ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showPwdFields ? 'Hide' : 'Show'}</span>
                    </button>
                  </div>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-4 max-w-lg">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Current Password</label>
                    <input
                      type={showPwdFields ? 'text' : 'password'}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">New Password</label>
                      <input
                        type={showPwdFields ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 6 chars"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Confirm New Password</label>
                      <input
                        type={showPwdFields ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat new password"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="py-2 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
                  >
                    Update Password
                  </button>
                </form>
              </div>

              {/* Login History */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-sky-400" />
                    <h3 className="text-sm font-bold text-white">Recent Login History</h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    {(['all', 'success', '2fa_prompt', 'failed'] as const).map((statusKey) => (
                      <button
                        key={statusKey}
                        type="button"
                        onClick={() => setHistoryFilter(statusKey)}
                        className={`px-2.5 py-1 rounded-lg border transition-colors ${
                          historyFilter === statusKey
                            ? 'bg-indigo-600 border-indigo-500 text-white font-semibold'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {statusKey === 'all' && 'All'}
                        {statusKey === 'success' && 'Success'}
                        {statusKey === '2fa_prompt' && '2FA'}
                        {statusKey === 'failed' && 'Failed'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="text-[11px] text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="pb-2">Timestamp</th>
                        <th className="pb-2">Device / Method</th>
                        <th className="pb-2">IP Address</th>
                        <th className="pb-2">Location</th>
                        <th className="pb-2 text-right">Result</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {filteredHistory.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-800/30">
                          <td className="py-2.5 text-slate-300 font-sans">{item.timestamp}</td>
                          <td className="py-2.5 text-slate-300 font-sans">{item.device}</td>
                          <td className="py-2.5 text-slate-400">{item.ipAddress}</td>
                          <td className="py-2.5 text-slate-400 font-sans">{item.location}</td>
                          <td className="py-2.5 text-right">
                            {item.status === 'success' && (
                              <span className="text-emerald-400 font-sans font-medium">Success</span>
                            )}
                            {item.status === '2fa_prompt' && (
                              <span className="text-indigo-400 font-sans font-medium">2FA Prompt</span>
                            )}
                            {item.status === 'failed' && (
                              <span className="text-red-400 font-sans font-medium">Failed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredHistory.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-slate-500 font-sans">
                            No login events matching this filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Devices & Sessions Tab */}
          {activeTab === 'devices' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-white">Active Sessions & Trusted Devices</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Manage active Sanctum tokens, rename devices, and review trusted hardware.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={revokeAllTrustedDevices}
                    className="py-1.5 px-3 rounded-lg text-xs font-medium text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-colors"
                  >
                    Untrust Other Devices
                  </button>
                  <button
                    type="button"
                    onClick={terminateAllOtherSessions}
                    className="py-1.5 px-3 rounded-lg text-xs font-semibold text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-colors flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Log Out Other Devices
                  </button>
                </div>
              </div>

              {/* Device Summary + Filter Pills */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Active Sessions</div>
                  <div className="text-lg font-bold text-white font-mono tabular-nums mt-0.5">
                    {user.sessions.length}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Trusted Devices</div>
                  <div className="text-lg font-bold text-indigo-400 font-mono tabular-nums mt-0.5">
                    {trustedCount}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[11px] text-slate-400">2FA Enforcement</div>
                  <div className="text-sm font-semibold text-emerald-400 mt-1">
                    {user.twoFactorEnabled ? 'Protected' : 'Standard'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs border-b border-slate-800 pb-3">
                {(['all', 'active', 'trusted'] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDeviceFilter(key)}
                    className={`px-3 py-1.5 rounded-lg border transition-colors ${
                      deviceFilter === key
                        ? 'bg-indigo-600 border-indigo-500 text-white font-semibold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {key === 'all' && `All Devices (${user.sessions.length})`}
                    {key === 'active' && 'Recent / Active'}
                    {key === 'trusted' && `Trusted Devices (${trustedCount})`}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredSessions.map((sess) => {
                  const DeviceIcon =
                    sess.deviceType === 'mobile'
                      ? Smartphone
                      : sess.deviceType === 'server'
                      ? Server
                      : Monitor;
                  const isRenaming = renamingSessionId === sess.id;

                  return (
                    <div
                      key={sess.id}
                      className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                          <DeviceIcon className="w-4 h-4" />
                        </div>
                        <div>
                          {isRenaming ? (
                            <div className="flex items-center gap-2 mb-1">
                              <input
                                type="text"
                                value={renameValue}
                                onChange={(e) => setRenameValue(e.target.value)}
                                className="bg-slate-900 border border-indigo-500 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  renameSession(sess.id, renameValue);
                                  setRenamingSessionId(null);
                                }}
                                className="px-2 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-medium"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setRenamingSessionId(null)}
                                className="px-2 py-1 text-[11px] text-slate-400 hover:text-white"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-white">{sess.deviceName}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingSessionId(sess.id);
                                  setRenameValue(sess.deviceName);
                                }}
                                className="text-slate-500 hover:text-slate-300"
                                title="Rename device"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              {sess.isCurrent && (
                                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-medium">
                                  This Device
                                </span>
                              )}
                              {sess.trusted && (
                                <span className="text-[10px] bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded font-medium">
                                  Trusted
                                </span>
                              )}
                            </div>
                          )}
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {sess.browser}
                            {sess.os ? ` · ${sess.os}` : ''}
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                            {sess.ipAddress} · {sess.location} · {sess.lastActive}
                            {sess.signedInAt ? ` · Signed in ${sess.signedInAt}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => toggleTrustedSession(sess.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors flex items-center gap-1 ${
                            sess.trusted
                              ? 'bg-indigo-600/15 border-indigo-500/40 text-indigo-300 hover:bg-indigo-600/25'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          <span>{sess.trusted ? 'Trusted' : 'Trust Device'}</span>
                        </button>

                        {!sess.isCurrent && (
                          <button
                            type="button"
                            onClick={() => terminateSession(sess.id)}
                            className="text-xs text-slate-400 hover:text-red-400 p-2 rounded-lg hover:bg-slate-800 transition-colors"
                            title="Revoke session"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">Notification Channels & Alerts</h2>
                <p className="text-xs text-slate-400 mt-0.5">Control how and when NumberNest contacts you.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                  <div>
                    <h4 className="text-xs font-bold text-white">Instant SMS Arrival Audio Cue & Desktop Alert</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Play synthesizer chime and trigger browser desktop push when verification arrives.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={user.notificationSettings.smsAlerts}
                    onChange={(e) =>
                      updateUserProfile({
                        notificationSettings: { ...user.notificationSettings, smsAlerts: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                  <div>
                    <h4 className="text-xs font-bold text-white">Wallet Deposit & Low Balance Alerts</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Receive email notification when wallet falls below $5.00 or deposit is confirmed.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={user.notificationSettings.emailAlerts}
                    onChange={(e) =>
                      updateUserProfile({
                        notificationSettings: { ...user.notificationSettings, emailAlerts: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                  <div>
                    <h4 className="text-xs font-bold text-white">Security & New Device Logins</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Alert immediately when account is accessed from an unrecognized browser or IP address.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={user.notificationSettings.securityLogin}
                    onChange={(e) =>
                      updateUserProfile({
                        notificationSettings: { ...user.notificationSettings, securityLogin: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                  <div>
                    <h4 className="text-xs font-bold text-white">Promotional Discounts & Service Restock Drops</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Occasional weekend promo coupon codes and new country carrier additions.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={user.notificationSettings.marketingPromo}
                    onChange={(e) =>
                      updateUserProfile({
                        notificationSettings: { ...user.notificationSettings, marketingPromo: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Privacy & Settings Tab */}
          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                <div>
                  <h2 className="text-base font-bold text-white">Privacy & Data Governance</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Control how NumberNest masks sensitive OTP codes, stores expired SMS logs, and exposes your public profile.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Account Profile Visibility</label>
                    <select
                      value={user.privacySettings.profileVisibility}
                      onChange={(e) =>
                        updatePrivacySettings({
                          profileVisibility: e.target.value as 'private' | 'team' | 'public',
                        })
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="private">Private (Only Me)</option>
                      <option value="team">Enterprise Team Workspace Only</option>
                      <option value="public">Public Referral Profile</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Auto-Purge Expired SMS Logs</label>
                    <select
                      value={String(user.privacySettings.autoDeleteSmsDays)}
                      onChange={(e) => {
                        const val = e.target.value;
                        updatePrivacySettings({
                          autoDeleteSmsDays: val === 'never' ? 'never' : (Number(val) as 7 | 30 | 90),
                        });
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="7">After 7 Days (Strict Privacy)</option>
                      <option value="30">After 30 Days (Recommended)</option>
                      <option value="90">After 90 Days</option>
                      <option value="never">Keep Indefinitely</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                    <div>
                      <h4 className="text-xs font-bold text-white">Mask OTP Codes in Push & Toast Notifications</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Replace verification codes with •••••• inside floating alerts and notifications drawer (visible only in Inbox).
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={user.privacySettings.maskOtpInNotifications}
                      onChange={(e) => updatePrivacySettings({ maskOtpInNotifications: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                    <div>
                      <h4 className="text-xs font-bold text-white">Redact Virtual Numbers in Exported Data & Receipts</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Mask middle digits of assigned numbers when exporting account archives.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={user.privacySettings.maskPhoneOnReceipts}
                      onChange={(e) => updatePrivacySettings({ maskPhoneOnReceipts: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                    <div>
                      <h4 className="text-xs font-bold text-white">Require 2FA Confirmation for Wallet Withdrawals</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Enforce 6-digit authenticator verification before approving crypto or bank payout requests.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={user.privacySettings.require2FAForWithdrawals}
                      onChange={(e) => updatePrivacySettings({ require2FAForWithdrawals: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                    <div>
                      <h4 className="text-xs font-bold text-white">Display Handle on Affiliate Leaderboard</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Show your username (@{user.username}) instead of an anonymized partner ID in referral rankings.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={user.privacySettings.showOnReferralLeaderboard}
                      onChange={(e) => updatePrivacySettings({ showOnReferralLeaderboard: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                    <div>
                      <h4 className="text-xs font-bold text-white">Opt Out of Product Telemetry & Usage Analytics</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Disable non-essential session diagnostics and personalized carrier recommendations.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={user.privacySettings.analyticsOptOut}
                      onChange={(e) => updatePrivacySettings({ analyticsOptOut: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                    />
                  </div>
                </div>
              </div>

              {/* Data Portability & Danger Zone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Download className="w-4 h-4 text-sky-400" />
                      <h3 className="text-sm font-bold text-white">Export Personal Data (GDPR / CCPA)</h3>
                    </div>
                    <p className="text-xs text-slate-400">
                      Download a structured JSON archive containing your profile, {orders.length} virtual number orders,{' '}
                      {transactions.length} wallet transactions, login history, and device sessions.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={exportUserData}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 transition-colors flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download JSON Archive</span>
                  </button>
                </div>

                <div className="bg-slate-900 border border-red-900/40 rounded-2xl p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Trash2 className="w-4 h-4 text-red-400" />
                      <h3 className="text-sm font-bold text-red-400">Danger Zone: Delete Account</h3>
                    </div>
                    <p className="text-xs text-slate-400">
                      Permanently erase your NumberNest identity, release active numbers, revoke active sessions, and clear remaining balance (${user.walletBalance.toFixed(2)}).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteConfirmText('');
                      setShowDeleteModal(true);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Permanently Delete Account</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2FA Authenticator Setup Wizard Modal */}
      {show2FASetupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl">
            <button
              type="button"
              onClick={() => setShow2FASetupModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Setup 2FA Authenticator</h3>
                <p className="text-xs text-slate-400">Scan QR code with Google Authenticator or 1Password</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center gap-3">
              {/* Crisp Deterministic TOTP QR SVG */}
              <div className="p-3 bg-white rounded-xl">
                <svg className="w-28 h-28 text-slate-950" viewBox="0 0 25 25" fill="currentColor">
                  <path d="M1 1h7v7H1V1zm2 2v3h3V3H3zm14-2h7v7h-7V1zm2 2v3h3V3h-3zM1 17h7v7H1v-7zm2 2v3h3v-3H3zM10 1h2v2h-2V1zm4 0h2v4h-2V1zm-4 4h2v2h-2V5zm0 4h4v2h-4V9zm6-2h2v2h-2V7zm-2 4h4v2h-4v-2zm4 2h2v4h-2v-4zm2-2h2v2h-2v-2zM1 10h4v2H1v-2zm6 0h2v4H7v-4zm2 4h4v2H9v-2zm6 0h2v2h-2v-2zm-4 4h2v6h-2v-6zm4 2h4v2h-4v-2zm4-2h2v2h-2v-2zm0 4h2v2h-2v-2zM5 13h2v2H5v-2z" />
                </svg>
              </div>
              <div className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                <span className="font-mono text-indigo-300 tracking-wider">{user.twoFactorSecret}</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(user.twoFactorSecret, 'TOTP Secret Copied')}
                  className="text-slate-400 hover:text-white inline-flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleComplete2FASetup} className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-300">Enter 6-Digit Verification Code</label>
                  <span className="text-[11px] font-mono text-emerald-400">Demo: 123456</span>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  autoFocus
                  value={setup2FACode}
                  onChange={(e) => setSetup2FACode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-center text-base font-mono tracking-widest text-emerald-400 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShow2FASetupModal(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl"
                >
                  Verify & Enable 2FA
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Backup Recovery Codes Modal */}
      {showRecoveryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowRecoveryModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 className="text-base font-bold text-white">2FA Backup Recovery Codes</h3>
              <p className="text-xs text-slate-400 mt-1">
                Use any code below if you lose access to your authenticator device. Each code works once.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800">
              {user.recoveryCodes.map((code) => (
                <div
                  key={code}
                  className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-center font-mono text-xs text-indigo-300"
                >
                  {code}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={regenerateRecoveryCodes}
                className="px-3 py-2 rounded-xl text-xs font-medium text-amber-400 hover:bg-amber-500/10 border border-amber-500/20 inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Regenerate</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyToClipboard(user.recoveryCodes.join('\n'), 'Recovery Codes Copied')}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 inline-flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadRecoveryCodes}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .txt</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-red-400">Delete Account Permanently?</h3>
            <p className="text-xs text-slate-300">
              This action cannot be undone. All active virtual numbers, remaining wallet balance (${user.walletBalance.toFixed(2)}), and saved preferences will be immediately purged.
            </p>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
                Type <span className="font-mono text-red-400 font-bold">DELETE</span> to confirm
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                onClick={() => {
                  setShowDeleteModal(false);
                  deleteAccount();
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
