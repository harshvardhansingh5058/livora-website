'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/api';
import { getSafeRedirectPath, STRONG_PASSWORD_REGEX } from '@/lib/password';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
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

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(targetRedirect);
    }
  }, [authLoading, isAuthenticated, router, targetRedirect]);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});
  const [loginServerError, setLoginServerError] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginSubmitting, setLoginSubmitting] = useState(false);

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
    if (typeof window === 'undefined') return;
    try {
      const blockedMsg = sessionStorage.getItem('livora_blocked_message');
      if (blockedMsg) {
        setLoginServerError(blockedMsg);
        sessionStorage.removeItem('livora_blocked_message');
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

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
      <section className="livora-outer py-10 md:py-16">
        <Container className="space-y-6">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mx-auto h-[420px] max-w-[460px] w-full" />
        </Container>
      </section>
    );
  }

  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Breadcrumb
          items={[{ label: activeTab === 'register' ? 'Register' : 'Login' }]}
        />

      <div className="mx-auto max-w-[460px]">
        <div className="rounded-[2px] border border-border bg-white p-6 md:p-8 text-left">
          {/* Plain Underlined Tabs */}
          <div className="flex gap-6 border-b border-border mb-6">
            <button
              type="button"
              onClick={() => switchTab('login')}
              className={`pb-3 font-serif text-[14px] font-bold border-b-2 transition-colors duration-150 cursor-pointer ${
                activeTab === 'login'
                  ? 'border-navy text-navy'
                  : 'border-transparent text-body hover:text-navy'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchTab('register')}
              className={`pb-3 font-serif text-[14px] font-bold border-b-2 transition-colors duration-150 cursor-pointer ${
                activeTab === 'register'
                  ? 'border-navy text-navy'
                  : 'border-transparent text-body hover:text-navy'
              }`}
            >
              Register
            </button>
          </div>

          {activeTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
              <h1 className="font-serif text-[20px] font-bold text-navy">
                Sign In
              </h1>

              {loginServerError && (
                <div
                  role="alert"
                  className="rounded-[2px] border border-navy bg-surface px-3.5 py-2.5 text-[13px] font-medium text-navy"
                >
                  {loginServerError}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="block text-[13px] font-medium text-navy"
                >
                  Email Address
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
                  className={`h-11 w-full rounded-[2px] border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:outline-none ${
                    loginErrors.email
                      ? 'border-navy'
                      : 'border-border focus:border-navy'
                  }`}
                />
                {loginErrors.email && (
                  <p className="text-[12px] font-medium text-navy">
                    {loginErrors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="block text-[13px] font-medium text-navy"
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[12px] font-medium text-navy hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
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
                    className={`h-11 w-full rounded-[2px] border bg-white px-3.5 pr-11 text-[14px] text-navy placeholder:text-muted focus:outline-none ${
                      loginErrors.password
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={showLoginPassword ? faEyeSlash : faEye}
                      className="h-4 w-4"
                    />
                  </button>
                </div>
                {loginErrors.password && (
                  <p className="text-[12px] font-medium text-navy">
                    {loginErrors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loginSubmitting}
                className="w-full h-11 inline-flex items-center justify-center rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 disabled:opacity-60 cursor-pointer"
              >
                {loginSubmitting ? 'Signing In...' : 'Login'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
              <h1 className="font-serif text-[20px] font-bold text-navy">
                Create Account
              </h1>

              {regServerError && (
                <div
                  role="alert"
                  className="rounded-[2px] border border-navy bg-surface px-3.5 py-2.5 text-[13px] font-medium text-navy"
                >
                  {regServerError}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-name"
                  className="block text-[13px] font-medium text-navy"
                >
                  Full Name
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
                  className={`h-11 w-full rounded-[2px] border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:outline-none ${
                    regErrors.name
                      ? 'border-navy'
                      : 'border-border focus:border-navy'
                  }`}
                />
                {regErrors.name && (
                  <p className="text-[12px] font-medium text-navy">
                    {regErrors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-email"
                  className="block text-[13px] font-medium text-navy"
                >
                  Email Address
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
                  className={`h-11 w-full rounded-[2px] border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:outline-none ${
                    regErrors.email
                      ? 'border-navy'
                      : 'border-border focus:border-navy'
                  }`}
                />
                {regErrors.email && (
                  <p className="text-[12px] font-medium text-navy">
                    {regErrors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-phone"
                  className="block text-[13px] font-medium text-navy"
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
                  className="h-11 w-full rounded-[2px] border border-border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[13px] font-medium text-navy">
                  Avatar (Optional)
                </span>
                <div className="flex items-center gap-3">
                  {avatarPreview && (
                    <img
                      src={avatarPreview}
                      alt="Avatar preview"
                      className="h-11 w-11 rounded-full border border-border object-cover"
                    />
                  )}
                  <label className="inline-flex h-10 items-center rounded-[2px] border border-border bg-white px-3.5 text-[13px] font-medium text-navy hover:border-navy transition-colors duration-150 cursor-pointer">
                    <span>{avatarFile ? 'Change Photo' : 'Choose Image'}</span>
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
                      className="text-[12px] font-medium text-navy hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {regErrors.avatar && (
                  <p className="text-[12px] font-medium text-navy">
                    {regErrors.avatar}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-password"
                  className="block text-[13px] font-medium text-navy"
                >
                  Password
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
                    className={`h-11 w-full rounded-[2px] border bg-white px-3.5 pr-11 text-[14px] text-navy placeholder:text-muted focus:outline-none ${
                      regErrors.password
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((prev) => !prev)}
                    aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={showRegPassword ? faEyeSlash : faEye}
                      className="h-4 w-4"
                    />
                  </button>
                </div>
                {regErrors.password && (
                  <p className="text-[12px] font-medium text-navy">
                    {regErrors.password}
                  </p>
                )}
              </div>

              <PasswordStrengthHint password={regForm.password} />

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-confirm-password"
                  className="block text-[13px] font-medium text-navy"
                >
                  Confirm Password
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
                    className={`h-11 w-full rounded-[2px] border bg-white px-3.5 pr-11 text-[14px] text-navy placeholder:text-muted focus:outline-none ${
                      regErrors.confirmPassword
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirm((prev) => !prev)}
                    aria-label={showRegConfirm ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={showRegConfirm ? faEyeSlash : faEye}
                      className="h-4 w-4"
                    />
                  </button>
                </div>
                {regErrors.confirmPassword && (
                  <p className="text-[12px] font-medium text-navy">
                    {regErrors.confirmPassword}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={regSubmitting}
                className="w-full h-11 inline-flex items-center justify-center rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 disabled:opacity-60 cursor-pointer"
              >
                {regSubmitting ? 'Creating Account...' : 'Register'}
              </button>
            </form>
          )}
        </div>
      </div>
      </Container>
    </section>
  );
}
