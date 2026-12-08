'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { useToast } from '@/components/ui/Toast';
import api, { getApiErrorMessage } from '@/lib/api';
import { imageUrl } from '@/lib/image';
import { STRONG_PASSWORD_REGEX } from '@/lib/password';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import PasswordStrengthHint from '@/components/auth/PasswordStrengthHint';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function DashboardSkeleton() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Skeleton className="h-72 lg:col-span-3" />
          <Skeleton className="h-[440px] lg:col-span-9" />
        </div>
      </Container>
    </section>
  );
}

export default function DashboardClient() {
  const router = useRouter();
  const {
    user,
    baseUrl,
    loading: authLoading,
    isAuthenticated,
    logout,
    updateProfile,
  } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { showToast } = useToast();

  const [activeSection, setActiveSection] = useState('profile');

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [addresses, setAddresses] = useState([]);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [profileServerError, setProfileServerError] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwVisibility, setPwVisibility] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [pwErrors, setPwErrors] = useState({});
  const [pwServerError, setPwServerError] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login-register?redirect=/my-dashboard');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!user) return;
    setProfileForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
    });
    setAddresses(
      Array.isArray(user.address)
        ? user.address.map((addr) => ({
            line1: addr?.line1 || '',
            city: addr?.city || '',
            state: addr?.state || '',
            pincode: addr?.pincode || '',
          }))
        : []
    );
    setAvatarLoadError(false);
  }, [user]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const userInitials = useMemo(() => {
    const name = user?.name || '';
    return (
      name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join('') || 'U'
    );
  }, [user?.name]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileErrors((prev) => ({
        ...prev,
        avatar: 'Avatar must be an image file.',
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileErrors((prev) => ({
        ...prev,
        avatar: 'Avatar image must be smaller than 5 MB.',
      }));
      return;
    }
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setProfileErrors((prev) => ({ ...prev, avatar: '' }));
  };

  const cancelPendingAvatar = () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(null);
    setAvatarPreview('');
  };

  const addAddress = () => {
    setAddresses((prev) => [
      ...prev,
      { line1: '', city: '', state: '', pincode: '' },
    ]);
  };

  const updateAddressField = (index, field, value) => {
    setAddresses((prev) =>
      prev.map((addr, idx) =>
        idx === index ? { ...addr, [field]: value } : addr
      )
    );
  };

  const removeAddress = (index) => {
    setAddresses((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileServerError('');
    const errors = {};

    const name = profileForm.name.trim();
    const email = profileForm.email.trim();
    const phone = profileForm.phone.trim();

    if (!name) errors.name = 'Name is required.';
    if (!email) {
      errors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const cleanedAddresses = addresses
      .map((addr) => ({
        line1: addr.line1.trim(),
        city: addr.city.trim(),
        state: addr.state.trim(),
        pincode: addr.pincode.trim(),
      }))
      .filter(
        (addr) => addr.line1 || addr.city || addr.state || addr.pincode
      );

    setProfileSaving(true);
    try {
      let payload;
      if (avatarFile) {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        formData.append('phone', phone);
        formData.append('address', JSON.stringify(cleanedAddresses));
        formData.append('avatar', avatarFile);
        payload = formData;
      } else {
        payload = {
          name,
          email,
          phone,
          address: cleanedAddresses,
        };
      }

      const res = await updateProfile(payload);
      if (res?._status) {
        cancelPendingAvatar();
        showToast(res._message || 'Profile updated successfully', 'success');
      } else {
        const msg = res?._message || 'Could not update profile.';
        setProfileServerError(msg);
        showToast(msg, 'error');
      }
    } catch (error) {
      const status = error?.response?.status;
      const msg = getApiErrorMessage(error, 'Failed to update profile.');
      if (status === 409) {
        setProfileErrors((prev) => ({ ...prev, email: msg }));
      }
      setProfileServerError(msg);
      showToast(msg, 'error');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwServerError('');
    const errors = {};

    if (!pwForm.currentPassword) {
      errors.currentPassword = 'Current password is required.';
    }
    if (!pwForm.newPassword) {
      errors.newPassword = 'New password is required.';
    } else if (!STRONG_PASSWORD_REGEX.test(pwForm.newPassword)) {
      errors.newPassword =
        'Password must be 8+ characters with uppercase, lowercase, number, and special character (no spaces).';
    } else if (pwForm.newPassword === pwForm.currentPassword) {
      errors.newPassword =
        'New password must be different from your current password.';
    }

    if (!pwForm.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.';
    } else if (pwForm.confirmPassword !== pwForm.newPassword) {
      errors.confirmPassword = 'New password and confirm password do not match.';
    }

    setPwErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setPwSaving(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
        confirmPassword: pwForm.confirmPassword,
      });

      if (data?._status) {
        setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        showToast(data._message || 'Password updated successfully', 'success');
      } else {
        const msg = data?._message || 'Unable to update password.';
        setPwServerError(msg);
        showToast(msg, 'error');
      }
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Unable to update password.');
      if (error?.response?.status === 401) {
        setPwErrors((prev) => ({ ...prev, currentPassword: msg }));
      }
      setPwServerError(msg);
      showToast(msg, 'error');
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Logged out', 'info');
    router.push('/');
  };

  if (authLoading || !isAuthenticated) {
    return <DashboardSkeleton />;
  }

  const savedAvatarSrc =
    user?.avatar && !avatarLoadError ? imageUrl(baseUrl, user.avatar) : '';
  const displayAvatar = avatarPreview || savedAvatarSrc;

  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Breadcrumb items={[{ label: 'My Dashboard' }]} />

      <div className="border-b border-border pb-4 text-left">
        <h1 className="font-serif text-[24px] md:text-[26px] font-bold text-navy leading-[1.2]">
          My Dashboard
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Vertical Menu */}
        <aside className="lg:col-span-3 rounded-[2px] border border-border bg-white overflow-hidden">
          <div className="border-b border-border p-4 flex items-center gap-3 text-left">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-border bg-navy text-white flex items-center justify-center">
              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt={user?.name || 'Profile avatar'}
                  onError={() => setAvatarLoadError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-[14px] font-bold text-white">
                  {userInitials}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-navy truncate">
                {user?.name}
              </p>
              <p className="text-[12px] text-muted truncate">{user?.email}</p>
            </div>
          </div>

          <nav aria-label="Dashboard navigation" className="py-2 text-left">
            <button
              type="button"
              onClick={() => setActiveSection('profile')}
              className={`flex w-full h-11 items-center border-l-2 px-4 text-[13px] transition-colors duration-150 cursor-pointer ${
                activeSection === 'profile'
                  ? 'border-navy font-bold text-navy'
                  : 'border-transparent font-medium text-body hover:text-navy'
              }`}
            >
              Profile
            </button>

            <Link
              href="/wishlist"
              className="flex w-full h-11 items-center justify-between border-l-2 border-transparent px-4 text-[13px] font-medium text-body hover:text-navy transition-colors duration-150"
            >
              <span>Wishlist</span>
              <span className="text-[12px] font-bold text-navy">
                {wishlistCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setActiveSection('password')}
              className={`flex w-full h-11 items-center border-l-2 px-4 text-[13px] transition-colors duration-150 cursor-pointer ${
                activeSection === 'password'
                  ? 'border-navy font-bold text-navy'
                  : 'border-transparent font-medium text-body hover:text-navy'
              }`}
            >
              Change Password
            </button>

            <div className="my-1 border-t border-border" />

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full h-11 items-center border-l-2 border-transparent px-4 text-[13px] font-medium text-body hover:text-navy transition-colors duration-150 cursor-pointer"
            >
              Logout
            </button>
          </nav>
        </aside>

        {/* Main Panel */}
        <section className="lg:col-span-9 rounded-[2px] border border-border bg-white p-6 md:p-8 text-left">
          {activeSection === 'profile' ? (
            <form onSubmit={handleProfileSubmit} noValidate className="space-y-6">
              <div>
                <h2 className="font-serif text-[20px] font-bold text-navy">
                  Profile Details
                </h2>
                <p className="mt-1 text-[13px] text-muted">
                  Update your name, contact details, and saved addresses.
                </p>
              </div>

              {profileServerError && (
                <div
                  role="alert"
                  className="rounded-[2px] border border-navy bg-surface px-4 py-3 text-[13px] font-medium text-navy"
                >
                  {profileServerError}
                </div>
              )}

              {/* Avatar */}
              <div className="flex flex-wrap items-center gap-4 rounded-[2px] border border-border bg-surface p-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-border bg-navy text-white flex items-center justify-center">
                  {displayAvatar ? (
                    <img
                      src={displayAvatar}
                      alt={user?.name || 'User avatar'}
                      onError={() => setAvatarLoadError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[18px] font-bold">
                      {userInitials}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex h-10 items-center rounded-[2px] border border-navy bg-white px-4 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer">
                      <span>{displayAvatar ? 'Change Avatar' : 'Upload Avatar'}</span>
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
                        onClick={cancelPendingAvatar}
                        className="h-10 rounded-[2px] border border-border bg-white px-3 text-[12px] font-medium text-navy hover:border-navy cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <p className="text-[12px] text-muted">
                    JPG, PNG, or WEBP up to 5 MB.
                  </p>
                  {profileErrors.avatar && (
                    <p className="text-[12px] font-medium text-navy">
                      {profileErrors.avatar}
                    </p>
                  )}
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="profile-name"
                    className="block text-[13px] font-medium text-navy"
                  >
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => {
                      setProfileForm((prev) => ({ ...prev, name: e.target.value }));
                      if (profileErrors.name) {
                        setProfileErrors((prev) => ({ ...prev, name: '' }));
                      }
                    }}
                    className={`h-11 w-full rounded-[2px] border bg-white px-3.5 text-[14px] text-navy focus:outline-none ${
                      profileErrors.name
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  {profileErrors.name && (
                    <p className="text-[12px] font-medium text-navy">
                      {profileErrors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-email"
                    className="block text-[13px] font-medium text-navy"
                  >
                    Email Address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => {
                      setProfileForm((prev) => ({ ...prev, email: e.target.value }));
                      if (profileErrors.email) {
                        setProfileErrors((prev) => ({ ...prev, email: '' }));
                      }
                    }}
                    className={`h-11 w-full rounded-[2px] border bg-white px-3.5 text-[14px] text-navy focus:outline-none ${
                      profileErrors.email
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  {profileErrors.email && (
                    <p className="text-[12px] font-medium text-navy">
                      {profileErrors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-phone"
                    className="block text-[13px] font-medium text-navy"
                  >
                    Phone Number
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder="+91 98765 43210"
                    className="h-11 w-full rounded-[2px] border border-border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
                  />
                </div>
              </div>

              {/* Addresses */}
              <div className="space-y-4 border-t border-border pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-[16px] font-bold text-navy">
                      Saved Addresses
                    </h3>
                    <p className="text-[13px] text-muted">
                      Add or edit addresses on your account.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addAddress}
                    className="h-10 rounded-[2px] border border-navy bg-white px-4 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer"
                  >
                    Add Address
                  </button>
                </div>

                {addresses.length === 0 ? (
                  <p className="rounded-[2px] border border-border bg-surface p-4 text-[13px] text-muted">
                    No addresses saved yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {addresses.map((addr, idx) => (
                      <div
                        key={idx}
                        className="rounded-[2px] border border-border bg-surface p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-medium uppercase tracking-[0.5px] text-muted">
                            Address {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeAddress(idx)}
                            className="text-[13px] font-medium text-navy hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              value={addr.line1}
                              onChange={(e) =>
                                updateAddressField(idx, 'line1', e.target.value)
                              }
                              placeholder="House / Street / Area"
                              aria-label={`Address ${idx + 1} line 1`}
                              className="h-11 w-full rounded-[2px] border border-border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
                            />
                          </div>
                          <input
                            type="text"
                            value={addr.city}
                            onChange={(e) =>
                              updateAddressField(idx, 'city', e.target.value)
                            }
                            placeholder="City"
                            aria-label={`Address ${idx + 1} city`}
                            className="h-11 w-full rounded-[2px] border border-border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
                          />
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={addr.state}
                              onChange={(e) =>
                                updateAddressField(idx, 'state', e.target.value)
                              }
                              placeholder="State"
                              aria-label={`Address ${idx + 1} state`}
                              className="h-11 w-full rounded-[2px] border border-border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
                            />
                            <input
                              type="text"
                              value={addr.pincode}
                              onChange={(e) =>
                                updateAddressField(idx, 'pincode', e.target.value)
                              }
                              placeholder="Pincode"
                              aria-label={`Address ${idx + 1} pincode`}
                              className="h-11 w-full rounded-[2px] border border-border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="h-11 inline-flex items-center justify-center rounded-[2px] bg-navy px-7 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 disabled:opacity-60 cursor-pointer"
                >
                  {profileSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={handlePasswordSubmit}
              noValidate
              className="max-w-lg space-y-5"
            >
              <div>
                <h2 className="font-serif text-[20px] font-bold text-navy">
                  Change Password
                </h2>
                <p className="mt-1 text-[13px] text-muted">
                  Update your account password.
                </p>
              </div>

              {pwServerError && (
                <div
                  role="alert"
                  className="rounded-[2px] border border-navy bg-surface px-4 py-3 text-[13px] font-medium text-navy"
                >
                  {pwServerError}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="current-password"
                  className="block text-[13px] font-medium text-navy"
                >
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="current-password"
                    type={pwVisibility.current ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={pwForm.currentPassword}
                    onChange={(e) => {
                      setPwForm((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }));
                      if (pwErrors.currentPassword) {
                        setPwErrors((prev) => ({ ...prev, currentPassword: '' }));
                      }
                    }}
                    className={`h-11 w-full rounded-[2px] border bg-white px-3.5 pr-11 text-[14px] text-navy focus:outline-none ${
                      pwErrors.currentPassword
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPwVisibility((p) => ({ ...p, current: !p.current }))
                    }
                    aria-label={
                      pwVisibility.current
                        ? 'Hide current password'
                        : 'Show current password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={pwVisibility.current ? faEyeSlash : faEye}
                      className="h-4 w-4"
                    />
                  </button>
                </div>
                {pwErrors.currentPassword && (
                  <p className="text-[12px] font-medium text-navy">
                    {pwErrors.currentPassword}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="new-password"
                  className="block text-[13px] font-medium text-navy"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={pwVisibility.next ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={pwForm.newPassword}
                    onChange={(e) => {
                      setPwForm((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }));
                      if (pwErrors.newPassword) {
                        setPwErrors((prev) => ({ ...prev, newPassword: '' }));
                      }
                    }}
                    className={`h-11 w-full rounded-[2px] border bg-white px-3.5 pr-11 text-[14px] text-navy focus:outline-none ${
                      pwErrors.newPassword
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPwVisibility((p) => ({ ...p, next: !p.next }))
                    }
                    aria-label={
                      pwVisibility.next ? 'Hide new password' : 'Show new password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={pwVisibility.next ? faEyeSlash : faEye}
                      className="h-4 w-4"
                    />
                  </button>
                </div>
                {pwErrors.newPassword && (
                  <p className="text-[12px] font-medium text-navy">
                    {pwErrors.newPassword}
                  </p>
                )}
              </div>

              <PasswordStrengthHint password={pwForm.newPassword} />

              <div className="space-y-1.5">
                <label
                  htmlFor="confirm-new-password"
                  className="block text-[13px] font-medium text-navy"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="confirm-new-password"
                    type={pwVisibility.confirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={pwForm.confirmPassword}
                    onChange={(e) => {
                      setPwForm((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }));
                      if (pwErrors.confirmPassword) {
                        setPwErrors((prev) => ({
                          ...prev,
                          confirmPassword: '',
                        }));
                      }
                    }}
                    className={`h-11 w-full rounded-[2px] border bg-white px-3.5 pr-11 text-[14px] text-navy focus:outline-none ${
                      pwErrors.confirmPassword
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPwVisibility((p) => ({ ...p, confirm: !p.confirm }))
                    }
                    aria-label={
                      pwVisibility.confirm
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={pwVisibility.confirm ? faEyeSlash : faEye}
                      className="h-4 w-4"
                    />
                  </button>
                </div>
                {pwErrors.confirmPassword && (
                  <p className="text-[12px] font-medium text-navy">
                    {pwErrors.confirmPassword}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={pwSaving}
                className="h-11 inline-flex items-center justify-center rounded-[2px] bg-navy px-7 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 disabled:opacity-60 cursor-pointer"
              >
                {pwSaving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}
        </section>
      </div>
      </Container>
    </section>
  );
}
