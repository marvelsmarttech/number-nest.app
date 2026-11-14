import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  Shield,
  Lock,
  Mail,
  KeyRound,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  Server,
} from 'lucide-react';

export const AdminAuthPages: React.FC = () => {
  const {
    adminRoute,
    navigateAdminRoute,
    exitAdminPortal,
    adminLogin,
    adminForgotPassword,
    adminResetPassword,
    pendingAdminResetEmail,
  } = useAdmin();

  const [email, setEmail] = useState('marcus.vance@numbernest.com');
  const [password, setPassword] = useState('Admin@2026!');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPass, setShowPass] = useState(false);

  const [resetEmail, setResetEmail] = useState('marcus.vance@numbernest.com');
  const [resetToken, setResetToken] = useState('ADM-948210');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);
    const ok = await adminLogin(email, password, rememberMe);
    setIsSubmitting(false);
    if (!ok) setFormError('Invalid administrator credentials.');
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!resetEmail.trim()) {
      setFormError('Administrator email address is required.');
      return;
    }
    setIsSubmitting(true);
    await adminForgotPassword(resetEmail);
    setIsSubmitting(false);
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (newPassword !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }
    setIsSubmitting(true);
    const ok = await adminResetPassword(resetToken, newPassword);
    setIsSubmitting(false);
    if (!ok) setFormError('Unable to reset password. Verify token and password strength.');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Admin Auth Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between py-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
            N
          </div>
          <div>
            <span className="text-sm font-bold text-white tracking-tight">NumberNest Enterprise NOC</span>
            <span className="block text-[10px] font-mono text-amber-400">
              Route: {adminRoute}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={exitAdminPortal}
          className="py-1.5 px-3 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Customer Storefront</span>
        </button>
      </div>

      {/* Centered Auth Card */}
      <div className="w-full max-w-md mx-auto my-auto py-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg">
              <Shield className="w-3.5 h-3.5" />
              <span>ISOLATED ADMIN GUARD</span>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 inline-flex items-center gap-1">
              <Server className="w-3 h-3" /> TLS 1.3
            </span>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-900/60 text-xs text-rose-300">
              {formError}
            </div>
          )}

          {/* /admin/login */}
          {adminRoute === '/admin/login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-white">Administrator Sign In</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Separate enterprise control plane for NOC operations, finance approvals, and platform CMS.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Admin Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@numbernest.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-9 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-white"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Remember admin session (30 days)</span>
                </label>
                <button
                  type="button"
                  onClick={() => navigateAdminRoute('/admin/forgot-password')}
                  className="text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-600/20"
              >
                <span>{isSubmitting ? 'Verifying Admin Token...' : 'Sign In to /admin/dashboard'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 font-mono">
                Sandbox Admin Pre-filled: <span className="text-slate-200">marcus.vance@numbernest.com</span> · Sanctum Admin Guard
              </div>
            </form>
          )}

          {/* /admin/forgot-password */}
          {adminRoute === '/admin/forgot-password' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-white">Reset Admin Credentials</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Enter your verified NumberNest operator email to receive an encrypted recovery token.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Operator Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
              >
                {isSubmitting ? 'Dispatching Token...' : 'Send Admin Recovery Token'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => navigateAdminRoute('/admin/login')}
                  className="text-slate-400 hover:text-white"
                >
                  Back to /admin/login
                </button>
                <button
                  type="button"
                  onClick={() => navigateAdminRoute('/admin/reset-password')}
                  className="text-indigo-400 hover:text-indigo-300"
                >
                  Already have a token?
                </button>
              </div>
            </form>
          )}

          {/* /admin/reset-password */}
          {adminRoute === '/admin/reset-password' && (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-white">Set New Admin Password</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Resetting password for <span className="font-mono text-slate-200">{pendingAdminResetEmail || 'marcus.vance@numbernest.com'}</span>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Recovery Token</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="ADM-948210"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Updating Password...' : 'Confirm Admin Password Reset'}</span>
              </button>

              <button
                type="button"
                onClick={() => navigateAdminRoute('/admin/login')}
                className="w-full text-center text-xs text-slate-400 hover:text-white"
              >
                Return to /admin/login
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Footer note */}
      <div className="max-w-6xl w-full mx-auto text-center text-[11px] font-mono text-slate-500 py-2">
        Laravel 12 Sanctum Admin Guard · Endpoint Ready: /api/v1/admin/*
      </div>
    </div>
  );
};
