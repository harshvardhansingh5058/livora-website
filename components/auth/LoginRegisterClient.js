'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCamera,
  faEye,
  faEyeSlash,
  faSpinner,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/api';
import { getSafeRedirectPath, STRONG_PASSWORD_REGEX } from '@/lib/password';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { Skeleton } from '@/components/ui/Skeleton';
import PasswordStrengthHint from '@/components/auth/PasswordStrengthHint';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginRegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, loading: authLoading, login, register } = useAuth();
  const { showToast } = useToast();

  const tabParam = searchParams.get('tab');
  const redirectParam = searchParams.get('redirect');
  const targetRedirect = useMemo(
    () => getSafeRedirectPath(redirectParam, '/my-dashboard'),
    [redirectParam]
  );

  const [activeTab, setActiveTab] = useState(
    tabParam === 'register' ? 'register' : 'login'
  );

  useEffect(() => {
    setActiveTab(tabParam === 'register' ? 'register' : 'login');
  }, [tabParam]);

  // Redirect away if already logged in
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(targetRedirect);
    }
  }, [authLoading, isAuthenticated, router, targetRedirect]);

  // Login State
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});
  const [loginServerError, setLoginServerError] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Register State
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [regErrors, setRegErrors] = useState({});
  const [regServerError, setRegServerError] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);
  const [regSubmitting, setRegSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const switchTab = (nextTab) => {
    setActiveTab(nextTab);
    setLoginServerError('');
    setRegServerError('');
    const params = new URLSearchParams();
    if (nextTab === 'register') params.set('tab', 'register');
    if (redirectParam) params.set('redirect', redirectParam);
    const qs = params.toString();
    router.replace(qs ? `/login-register?${qs}` : '/login-register');
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setRegErrors((prev) => ({
        ...prev,
        avatar: 'Please select a valid image file.',
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setRegErrors((prev) => ({
        ...prev,
        avatar: 'Avatar image must be smaller than 5 MB.',
      }));
      return;
    }

    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setRegErrors((prev) => ({ ...prev, avatar: '' }));
  };

  const clearAvatar = () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(null);
    setAvatarPreview('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginServerError('');
    const errors = {};

    const email = loginForm.email.trim();
    if (!email) {
      errors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!loginForm.password) {
      errors.password = 'Password is required.';
    }

    setLoginErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoginSubmitting(true);
    try {
      const res = await login({ email, password: loginForm.password });
      if (res?._status) {
        showToast(res._message || 'Login successful', 'success');
        router.replace(targetRedirect);
      } else {
        const msg = res?._message || 'Unable to login.';
        setLoginServerError(msg);
        showToast(msg, 'error');
      }
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Invalid email or password.');
      setLoginServerError(msg);
      showToast(msg, 'error');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegServerError('');
    const errors = {};

    const name = regForm.name.trim();
    const email = regForm.email.trim();
    const phone = regForm.phone.trim();

    if (!name) {
      errors.name = 'Full name is required.';
    }
    if (!email) {
      errors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!regForm.password) {
      errors.password = 'Password is required.';
    } else if (!STRONG_PASSWORD_REGEX.test(regForm.password)) {
      errors.password =
        'Password must be 8+ characters with uppercase, lowercase, number, and special character (no spaces).';
    }
    if (!regForm.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (regForm.confirmPassword !== regForm.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setRegErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setRegSubmitting(true);
    try {
      let payload;
      if (avatarFile) {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        formData.append('password', regForm.password);
        if (phone) formData.append('phone', phone);
        formData.append('avatar', avatarFile);
        payload = formData;
      } else {
        payload = {
          name,
          email,
          password: regForm.password,
          ...(phone ? { phone } : {}),
        };
      }

      const res = await register(payload);
      if (res?._status) {
        showToast(res._message || 'Account registered successfully', 'success');
        router.replace(targetRedirect);
      } else {
        const msg = res?._message || 'Unable to register account.';
        setRegServerError(msg);
        showToast(msg, 'error');
      }
    } catch (error) {
      const status = error?.response?.status;
      const msg = getApiErrorMessage(error, 'Registration failed. Please try again.');
      if (status === 409) {
        setRegErrors((prev) => ({ ...prev, email: msg }));
      }
      setRegServerError(msg);
      showToast(msg, 'error');
    } finally {
      setRegSubmitting(false);
    }
  };

  if (authLoading || isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 space-y-6">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-[460px] w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb
        items={[{ label: activeTab === 'register' ? 'Register' : 'Login' }]}
      />

      <div className="mx-auto max-w-xl">
        <div className="rounded-2xl border border-sage bg-white shadow-sm overflow-hidden">
          {/* Reference-style Tabs Header */}
          <div className="grid grid-cols-2 border-b border-sage bg-cream-soft/60">
            <button
              type="button"
              onClick={() => switchTab('login')}
              className={`py-4 font-serif text-lg font-bold transition-colors cursor-pointer border-b-2 ${
                activeTab === 'login'
                  ? 'border-brown bg-white text-navy'
                  : 'border-transparent text-navy/60 hover:text-navy'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchTab('register')}
              className={`py-4 font-serif text-lg font-bold transition-colors cursor-pointer border-b-2 ${
                activeTab === 'register'
                  ? 'border-brown bg-white text-navy'
                  : 'border-transparent text-navy/60 hover:text-navy'
              }`}
            >
              Register
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {activeTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} noValidate className="space-y-5">
                <div className="space-y-1">
                  <h1 className="font-serif text-2xl font-bold text-navy">
                    Welcome Back
                  </h1>
                  <p className="text-sm text-navy/70">
                    Sign in to manage your profile and saved wishlist pieces.
                  </p>
                </div>

                {loginServerError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    {loginServerError}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-navy"
                  >
                    Email Address <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={loginForm.email}
                    onChange={(e) => {
                      setLoginForm((prev) => ({ ...prev, email: e.target.value }));
                      if (loginErrors.email) {
                        setLoginErrors((prev) => ({ ...prev, email: '' }));
                      }
                    }}
                    placeholder="you@example.com"
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:outline-none ${
                      loginErrors.email
                        ? 'border-red-500 bg-red-50/40'
                        : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
                    }`}
                  />
                  {loginErrors.email && (
                    <p className="text-xs text-red-700">{loginErrors.email}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-navy"
                  >
                    Password <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginForm.password}
                      onChange={(e) => {
                        setLoginForm((prev) => ({ ...prev, password: e.target.value }));
                        if (loginErrors.password) {
                          setLoginErrors((prev) => ({ ...prev, password: '' }));
                        }
                      }}
                      placeholder="Enter your password"
                      className={`w-full rounded-lg border px-3.5 py-2.5 pr-11 text-sm text-navy placeholder:text-navy/40 focus:outline-none ${
                        loginErrors.password
                          ? 'border-red-500 bg-red-50/40'
                          : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/55 hover:text-brown cursor-pointer"
                    >
                      <FontAwesomeIcon
                        icon={showLoginPassword ? faEyeSlash : faEye}
                        className="h-4 w-4"
                      />
                    </button>
                  </div>
                  {loginErrors.password && (
                    <p className="text-xs text-red-700">{loginErrors.password}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loginSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {loginSubmitting && (
                    <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />
                  )}
                  <span>{loginSubmitting ? 'Signing In...' : 'Login'}</span>
                </button>

                <p className="text-center text-xs text-navy/70">
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchTab('register')}
                    className="font-semibold text-brown hover:text-navy underline underline-offset-2 cursor-pointer"
                  >
                    Create one now
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} noValidate className="space-y-5">
                <div className="space-y-1">
                  <h1 className="font-serif text-2xl font-bold text-navy">
                    Create an Account
                  </h1>
                  <p className="text-sm text-navy/70">
                    Join Livora to curate your furniture wishlist and profile.
                  </p>
                </div>

                {regServerError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    {regServerError}
                  </div>
                )}

                {/* Optional Avatar Upload */}
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-sage bg-cream-soft flex items-center justify-center">
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Avatar preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FontAwesomeIcon icon={faUser} className="h-6 w-6 text-navy/45" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 rounded-lg border border-sage bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:border-brown hover:text-brown transition-colors cursor-pointer">
                        <FontAwesomeIcon icon={faCamera} className="h-3.5 w-3.5" />
                        <span>{avatarFile ? 'Change Photo' : 'Upload Avatar (Optional)'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarChange}
                          className="sr-only"
                        />
                      </label>
                      {avatarFile && (
                        <button
                          type="button"
                          onClick={clearAvatar}
                          className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline cursor-pointer"
                        >
                          <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                    {regErrors.avatar && (
                      <p className="text-xs text-red-700">{regErrors.avatar}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-navy"
                  >
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    value={regForm.name}
                    onChange={(e) => {
                      setRegForm((prev) => ({ ...prev, name: e.target.value }));
                      if (regErrors.name) {
                        setRegErrors((prev) => ({ ...prev, name: '' }));
                      }
                    }}
                    placeholder="Aarav Sharma"
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:outline-none ${
                      regErrors.name
                        ? 'border-red-500 bg-red-50/40'
                        : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
                    }`}
                  />
                  {regErrors.name && (
                    <p className="text-xs text-red-700">{regErrors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="reg-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-navy"
                    >
                      Email Address <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={regForm.email}
                      onChange={(e) => {
                        setRegForm((prev) => ({ ...prev, email: e.target.value }));
                        if (regErrors.email) {
                          setRegErrors((prev) => ({ ...prev, email: '' }));
                        }
                      }}
                      placeholder="you@example.com"
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:outline-none ${
                        regErrors.email
                          ? 'border-red-500 bg-red-50/40'
                          : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
                      }`}
                    />
                    {regErrors.email && (
                      <p className="text-xs text-red-700">{regErrors.email}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="reg-phone"
                      className="block text-xs font-semibold uppercase tracking-wider text-navy"
                    >
                      Phone (Optional)
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      autoComplete="tel"
                      value={regForm.phone}
                      onChange={(e) =>
                        setRegForm((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="+91 98765 43210"
                      className="w-full rounded-lg border border-sage bg-cream-soft/30 px-3.5 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:border-brown focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-navy"
                  >
                    Password <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showRegPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={regForm.password}
                      onChange={(e) => {
                        setRegForm((prev) => ({ ...prev, password: e.target.value }));
                        if (regErrors.password) {
                          setRegErrors((prev) => ({ ...prev, password: '' }));
                        }
                      }}
                      placeholder="Create a strong password"
                      className={`w-full rounded-lg border px-3.5 py-2.5 pr-11 text-sm text-navy placeholder:text-navy/40 focus:outline-none ${
                        regErrors.password
                          ? 'border-red-500 bg-red-50/40'
                          : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/55 hover:text-brown cursor-pointer"
                    >
                      <FontAwesomeIcon
                        icon={showRegPassword ? faEyeSlash : faEye}
                        className="h-4 w-4"
                      />
                    </button>
                  </div>
                  {regErrors.password && (
                    <p className="text-xs text-red-700">{regErrors.password}</p>
                  )}
                </div>

                <PasswordStrengthHint password={regForm.password} />

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-confirm-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-navy"
                  >
                    Confirm Password <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-confirm-password"
                      type={showRegConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={regForm.confirmPassword}
                      onChange={(e) => {
                        setRegForm((prev) => ({
                          ...prev,
                          confirmPassword: e.target.value,
                        }));
                        if (regErrors.confirmPassword) {
                          setRegErrors((prev) => ({
                            ...prev,
                            confirmPassword: '',
                          }));
                        }
                      }}
                      placeholder="Re-enter your password"
                      className={`w-full rounded-lg border px-3.5 py-2.5 pr-11 text-sm text-navy placeholder:text-navy/40 focus:outline-none ${
                        regErrors.confirmPassword
                          ? 'border-red-500 bg-red-50/40'
                          : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegConfirm((prev) => !prev)}
                      aria-label={showRegConfirm ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/55 hover:text-brown cursor-pointer"
                    >
                      <FontAwesomeIcon
                        icon={showRegConfirm ? faEyeSlash : faEye}
                        className="h-4 w-4"
                      />
                    </button>
                  </div>
                  {regErrors.confirmPassword && (
                    <p className="text-xs text-red-700">
                      {regErrors.confirmPassword}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={regSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {regSubmitting && (
                    <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />
                  )}
                  <span>{regSubmitting ? 'Creating Account...' : 'Register'}</span>
                </button>

                <p className="text-center text-xs text-navy/70">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchTab('login')}
                    className="font-semibold text-brown hover:text-navy underline underline-offset-2 cursor-pointer"
                  >
                    Login here
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
