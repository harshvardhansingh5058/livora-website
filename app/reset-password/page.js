'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import api, { getApiErrorMessage } from '@/lib/api';
import { STRONG_PASSWORD_REGEX } from '@/lib/password';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import PasswordStrengthHint from '@/components/auth/PasswordStrengthHint';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = (searchParams.get('token') || '').trim();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const nextErrors = {};

    if (!newPassword) {
      nextErrors.newPassword = 'New password is required.';
    } else if (!STRONG_PASSWORD_REGEX.test(newPassword)) {
      nextErrors.newPassword =
        'Password must be 8+ characters with uppercase, lowercase, number, and special character (no spaces).';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.';
    } else if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/reset-password', {
        token,
        newPassword,
        confirmPassword,
      });

      if (data?._status) {
        setSuccessMessage(
          data._message || 'Password reset successfully. You can now sign in.'
        );
      } else {
        setServerError(
          data?._message || 'Invalid or expired password reset link.'
        );
      }
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          'Invalid or expired password reset link.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Breadcrumb
          items={[
            { label: 'Login', href: '/login-register' },
            { label: 'Reset Password' },
          ]}
        />

        <div className="mx-auto max-w-[460px]">
          <div className="rounded-[2px] border border-border bg-white p-6 md:p-8 text-left space-y-5">
            <div className="space-y-1.5 border-b border-border pb-4">
              <h1 className="font-serif text-[22px] font-bold text-navy">
                Reset Password
              </h1>
              <p className="text-[13px] text-body leading-[1.5]">
                Choose a new password for your Livora account.
              </p>
            </div>

            {!token ? (
              <div className="space-y-4">
                <div
                  role="alert"
                  className="rounded-[2px] border border-navy bg-surface px-3.5 py-3 text-[13px] font-medium text-navy"
                >
                  This password reset link is missing or invalid. Please request a
                  new one.
                </div>
                <Link
                  href="/forgot-password"
                  className="inline-flex h-10 items-center justify-center rounded-[2px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
                >
                  Request New Link
                </Link>
              </div>
            ) : successMessage ? (
              <div className="space-y-4">
                <div
                  role="status"
                  className="rounded-[2px] border border-[#E8D8BC] bg-surface px-4 py-3.5 text-[13px] text-navy leading-[1.55]"
                >
                  {successMessage}
                </div>
                <Link
                  href="/login-register"
                  className="inline-flex h-11 w-full items-center justify-center rounded-[2px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
                >
                  Sign In
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {serverError && (
                  <div
                    role="alert"
                    className="rounded-[2px] border border-navy bg-surface px-3.5 py-2.5 text-[13px] font-medium text-navy space-y-1.5"
                  >
                    <p>{serverError}</p>
                    <Link
                      href="/forgot-password"
                      className="inline-block text-[12px] underline"
                    >
                      Request a new reset link
                    </Link>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-new-password"
                    className="block text-[13px] font-medium text-navy"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="reset-new-password"
                      type={showNew ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (errors.newPassword) {
                          setErrors((p) => ({ ...p, newPassword: '' }));
                        }
                      }}
                      className={`h-11 w-full rounded-[2px] border bg-white px-3.5 pr-11 text-[14px] text-navy focus:outline-none ${
                        errors.newPassword
                          ? 'border-navy'
                          : 'border-border focus:border-navy'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      aria-label={showNew ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy cursor-pointer"
                    >
                      <FontAwesomeIcon
                        icon={showNew ? faEyeSlash : faEye}
                        className="h-4 w-4"
                      />
                    </button>
                  </div>
                  {errors.newPassword && (
                    <p className="text-[12px] font-medium text-navy">
                      {errors.newPassword}
                    </p>
                  )}
                </div>

                <PasswordStrengthHint password={newPassword} />

                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-confirm-password"
                    className="block text-[13px] font-medium text-navy"
                  >
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      id="reset-confirm-password"
                      type={showConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword) {
                          setErrors((p) => ({ ...p, confirmPassword: '' }));
                        }
                      }}
                      className={`h-11 w-full rounded-[2px] border bg-white px-3.5 pr-11 text-[14px] text-navy focus:outline-none ${
                        errors.confirmPassword
                          ? 'border-navy'
                          : 'border-border focus:border-navy'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={
                        showConfirm ? 'Hide password' : 'Show password'
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy cursor-pointer"
                    >
                      <FontAwesomeIcon
                        icon={showConfirm ? faEyeSlash : faEye}
                        className="h-4 w-4"
                      />
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-[12px] font-medium text-navy">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="h-11 w-full rounded-[2px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Updating...' : 'Reset Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <section className="livora-outer py-10 md:py-16">
          <Container className="space-y-6">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="mx-auto h-[360px] max-w-[460px] w-full" />
          </Container>
        </section>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
