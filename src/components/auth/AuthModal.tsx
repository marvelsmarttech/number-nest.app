import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Lock,
  Mail,
  User,
  ShieldCheck,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  RefreshCw,
} from 'lucide-react';

function getPasswordStrength(pwd: string): { label: string; score: number; color: string } {
  if (!pwd || pwd === '••••••••••••') return { label: '', score: 0, color: 'bg-slate-800' };
  let score = 0;
  if (pwd.length >= 6) score++;
  if (pwd.length >= 10) score++;
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  if (score <= 1) return { label: 'Weak', score: 1, color: 'bg-red-500' };
  if (score === 2) return { label: 'Fair', score: 2, color: 'bg-amber-500' };
  if (score === 3) return { label: 'Strong', score: 3, color: 'bg-sky-500' };
  return { label: 'Very Strong', score: 4, color: 'bg-emerald-500' };
}

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    user,
    pendingAuthEmail,
    login,
    socialLoginPlaceholder,
    register,
    verify2FA,
    requestPasswordReset,
    confirmPasswordReset,
    verifyEmailCode,
    resendVerificationEmail,
  } = useApp();

  const [email, setEmail] = useState('alex.wright@buildscale.io');
  const [password, setPassword] = useState('••••••••••••');
  const [name, setName] = useState('Alexander Wright');
  const [resetToken, setResetToken] = useState('492810');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [trust2FADevice, setTrust2FADevice] = useState(true);
  const [totpCode, setTotpCode] = useState('');
  const [emailVerifyCode, setEmailVerifyCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [oauthPending, setOauthPending] = useState<'google' | 'apple' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setErrorMsg('');
  }, [authModalMode, isAuthModalOpen]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  if (!isAuthModalOpen) return null;

  const targetEmail = pendingAuthEmail || user.email || email;
  const activePassword = authModalMode === 'reset' ? newPassword : password;
  const strength = getPasswordStrength(activePassword);

  const handleSocialAuth = (provider: 'google' | 'apple') => {
    setErrorMsg('');
    setOauthPending(provider);
    setTimeout(() => {
      socialLoginPlaceholder(provider);
      setOauthPending(null);
    }, 350);
  };

  const handleResendCode = () => {
    if (resendCooldown > 0) return;
    resendVerificationEmail();
    setResendCooldown(60);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (authModalMode === 'login') {
      if (!email || !password) {
        setErrorMsg('Please enter both email and password.');
        return;
      }
      login(email, password, rememberMe);
    } else if (authModalMode === 'register') {
      if (!name.trim() || !email.trim() || !password) {
        setErrorMsg('Please fill in all registration fields.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      setResendCooldown(60);
      register(name.trim(), email.trim(), password);
    } else if (authModalMode === 'forgot') {
      if (!email.trim()) {
        setErrorMsg('Please provide your account email.');
        return;
      }
      requestPasswordReset(email.trim());
    } else if (authModalMode === 'reset') {
      if (!resetToken.trim()) {
        setErrorMsg('Please enter the 6-digit password reset code.');
        return;
      }
      if (newPassword.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmPass) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      confirmPasswordReset(newPassword, resetToken);
      setNewPassword('');
      setConfirmPass('');
    } else if (authModalMode === '2fa') {
      const cleaned = totpCode.trim();
      if (cleaned.length < 6) {
        setErrorMsg('Please enter a 6-digit authenticator code or backup recovery code.');
        return;
      }
      const ok = verify2FA(cleaned, trust2FADevice);
      if (!ok) {
        setErrorMsg('Code rejected. Try demo TOTP "123456" or one of your saved recovery codes.');
      } else {
        setTotpCode('');
      }
    } else if (authModalMode === 'verify') {
      if (emailVerifyCode.trim().length < 4) {
        setErrorMsg('Please enter the 4-digit verification code sent to your inbox.');
        return;
      }
      const ok = verifyEmailCode(emailVerifyCode);
      if (ok) {
        setEmailVerifyCode('');
      } else {
        setErrorMsg('Invalid verification code. Try demo code "8492".');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-3">
            {authModalMode === 'login' && <Lock className="w-6 h-6" />}
            {authModalMode === 'register' && <User className="w-6 h-6" />}
            {authModalMode === 'forgot' && <Mail className="w-6 h-6" />}
            {authModalMode === 'reset' && <KeyRound className="w-6 h-6" />}
            {authModalMode === '2fa' && <ShieldCheck className="w-6 h-6" />}
            {authModalMode === 'verify' && <CheckCircle2 className="w-6 h-6" />}
          </div>

          <h2 className="text-xl font-bold text-white tracking-tight">
            {authModalMode === 'login' && 'Sign in to NumberNest'}
            {authModalMode === 'register' && 'Create your NumberNest Account'}
            {authModalMode === 'forgot' && 'Reset your Password'}
            {authModalMode === 'reset' && 'Set New Password'}
            {authModalMode === '2fa' && 'Two-Factor Authentication'}
            {authModalMode === 'verify' && 'Verify Your Email'}
          </h2>

          <p className="text-xs text-slate-400 mt-1">
            {authModalMode === 'login' && 'Enter your credentials to access your virtual numbers and wallet'}
            {authModalMode === 'register' && 'Instant access to 180+ countries with $10 welcome bonus'}
            {authModalMode === 'forgot' && "Enter your email address and we'll send a password reset code"}
            {authModalMode === 'reset' && `Reset code sent to ${targetEmail}. Choose a new password.`}
            {authModalMode === '2fa' && `Confirm identity for ${targetEmail} using your authenticator app or recovery code`}
            {authModalMode === 'verify' && `Enter the 4-digit code dispatched to ${targetEmail}`}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
            {errorMsg}
          </div>
        )}

        {/* Social Logins (UI Placeholders) on Login & Register */}
        {(authModalMode === 'login' || authModalMode === 'register') && (
          <div className="space-y-2.5 mb-5">
            <button
              type="button"
              disabled={oauthPending !== null}
              onClick={() => handleSocialAuth('google')}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-800 bg-slate-800/50 hover:bg-slate-800 disabled:opacity-60 text-slate-200 text-xs font-medium flex items-center justify-center gap-3 transition-colors"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>{oauthPending === 'google' ? 'Connecting Google OAuth...' : 'Continue with Google'}</span>
            </button>

            <button
              type="button"
              disabled={oauthPending !== null}
              onClick={() => handleSocialAuth('apple')}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-800 bg-slate-800/50 hover:bg-slate-800 disabled:opacity-60 text-slate-200 text-xs font-medium flex items-center justify-center gap-3 transition-colors"
            >
              <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.66-.82 1.12-1.95.99-3.09-1 .04-2.22.68-2.91 1.49-.6.7-1.13 1.83-.99 2.94 1.12.09 2.26-.52 2.91-1.34z" />
              </svg>
              <span>{oauthPending === 'apple' ? 'Connecting Apple ID...' : 'Continue with Apple'}</span>
            </button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-slate-900 px-3 text-slate-500">or continue with email</span>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Register: Full Name */}
          {authModalMode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alexander Wright"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          )}

          {/* Email input for login, register, forgot */}
          {(authModalMode === 'login' || authModalMode === 'register' || authModalMode === 'forgot') && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          )}

          {/* Password for login and register */}
          {(authModalMode === 'login' || authModalMode === 'register') && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-300">Password</label>
                {authModalMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setAuthModalMode('forgot')}
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {authModalMode === 'register' && strength.score > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1 rounded-full ${
                          step <= strength.score ? strength.color : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Strength: <span className="text-slate-200 font-medium">{strength.label}</span>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Remember Me for Login */}
          {authModalMode === 'login' && (
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-0 w-3.5 h-3.5"
                />
                <span>Remember this trusted device</span>
              </label>
              <button
                type="button"
                onClick={() => setAuthModalMode('2fa')}
                className="text-slate-500 hover:text-slate-300 transition-colors text-[11px]"
              >
                Use 2FA Token
              </button>
            </div>
          )}

          {/* 2FA Token Code */}
          {authModalMode === '2fa' && (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    6-Digit TOTP or Backup Recovery Code
                  </label>
                  <span className="text-[11px] font-mono text-indigo-400">Demo: 123456</span>
                </div>
                <input
                  type="text"
                  maxLength={10}
                  autoFocus
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.toUpperCase())}
                  placeholder="123456 or NN84-2910"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-3 text-center text-base font-mono tracking-widest text-indigo-400 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={trust2FADevice}
                  onChange={(e) => setTrust2FADevice(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-0 w-3.5 h-3.5"
                />
                <span>Trust this browser for 30 days</span>
              </label>
            </div>
          )}

          {/* Email Verification + Resend */}
          {authModalMode === 'verify' && (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-300">4-Digit Email Code</label>
                  <span className="text-[11px] font-mono text-emerald-400">Demo: 8492</span>
                </div>
                <input
                  type="text"
                  maxLength={4}
                  autoFocus
                  value={emailVerifyCode}
                  onChange={(e) => setEmailVerifyCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="8492"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-3 text-center text-lg font-mono tracking-widest text-emerald-400 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-400">Didn&apos;t receive the email?</span>
                <button
                  type="button"
                  disabled={resendCooldown > 0}
                  onClick={handleResendCode}
                  className="inline-flex items-center gap-1.5 font-medium text-indigo-400 hover:text-indigo-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>
                    {resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : 'Resend Verification Email'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Reset Password */}
          {authModalMode === 'reset' && (
            <>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-300">Reset Verification Code</label>
                  <span className="text-[11px] font-mono text-indigo-400">Demo: 492810</span>
                </div>
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value.trim())}
                  placeholder="492810"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-indigo-300 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    aria-label="Toggle new password visibility"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {strength.score > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1 rounded-full ${
                            step <= strength.score ? strength.color : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Strength: <span className="text-slate-200 font-medium">{strength.label}</span>
                    </p>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Confirm New Password</label>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full mt-2 py-3 px-4 rounded-xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2"
          >
            <span>
              {authModalMode === 'login' && 'Sign In'}
              {authModalMode === 'register' && 'Create Account'}
              {authModalMode === 'forgot' && 'Send Reset Code'}
              {authModalMode === 'reset' && 'Update Password'}
              {authModalMode === '2fa' && 'Verify 2FA'}
              {authModalMode === 'verify' && 'Confirm Email'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Modal Footer Mode Switch */}
        <div className="mt-6 text-center text-xs text-slate-400">
          {authModalMode === 'login' && (
            <p>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => setAuthModalMode('register')}
                className="text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Sign up free
              </button>
            </p>
          )}

          {authModalMode === 'register' && (
            <p>
              Already registered?{' '}
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className="text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Sign in
              </button>
            </p>
          )}

          {(authModalMode === 'forgot' || authModalMode === 'reset' || authModalMode === '2fa' || authModalMode === 'verify') && (
            <button
              type="button"
              onClick={() => setAuthModalMode('login')}
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              &larr; Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
