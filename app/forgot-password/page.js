'use client';

import { useState } from 'react';
import Link from 'next/link';
import api, { getApiErrorMessage } from '@/lib/api';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const trimmed = email.trim();
    if (!trimmed) {
      setEmailError('Email is required.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setEmailError('');

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', {
        email: trimmed,
      });

      if (data?._status) {
        setSuccessMessage(
          data._message ||
            'If an account exists with this email, a password reset link has been sent.'
        );
      } else {
        setServerError(
          data?._message || 'Unable to process your request right now.'
        );
      }
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          'Unable to send password reset email right now.'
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
            { label: 'Forgot Password' },
          ]}
        />

        <div className="mx-auto max-w-[460px]">
          <div className="rounded-[2px] border border-border bg-white p-6 md:p-8 text-left space-y-5">
            <div className="space-y-1.5 border-b border-border pb-4">
              <h1 className="font-serif text-[22px] font-bold text-navy">
                Forgot Password
              </h1>
              <p className="text-[13px] text-body leading-[1.5]">
                Enter your account email and we will send a 15-minute reset link.
              </p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="rounded-[2px] border border-navy bg-surface px-3.5 py-2.5 text-[13px] font-medium text-navy"
              >
                {serverError}
              </div>
            )}

            {successMessage ? (
              <div className="space-y-4">
                <div
                  role="status"
                  className="rounded-[2px] border border-[#E8D8BC] bg-surface px-4 py-3.5 text-[13px] text-navy leading-[1.55]"
                >
                  {successMessage}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <Link
                    href="/login-register"
                    className="inline-flex h-10 items-center justify-center rounded-[2px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
                  >
                    Back to Login
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSuccessMessage('');
                      setEmail('');
                    }}
                    className="text-[13px] font-medium text-navy hover:underline cursor-pointer"
                  >
                    Try another email
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="forgot-email"
                    className="block text-[13px] font-medium text-navy"
                  >
                    Email Address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder="you@example.com"
                    className={`h-11 w-full rounded-[2px] border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:outline-none ${
                      emailError
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  {emailError && (
                    <p className="text-[12px] font-medium text-navy">
                      {emailError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="h-11 w-full rounded-[2px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Sending link...' : 'Send Reset Link'}
                </button>

                <div className="pt-1 text-center">
                  <Link
                    href="/login-register"
                    className="text-[13px] font-medium text-navy hover:underline"
                  >
                    Back to Sign In
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
