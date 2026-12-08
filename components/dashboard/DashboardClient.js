'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCamera,
  faEye,
  faEyeSlash,
  faHeart,
  faKey,
  faLocationDot,
  faPlus,
  faRightFromBracket,
  faSpinner,
  faTrash,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { useToast } from '@/components/ui/Toast';
import api, { getApiErrorMessage } from '@/lib/api';
import { imageUrl } from '@/lib/image';
import { STRONG_PASSWORD_REGEX } from '@/lib/password';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { Skeleton } from '@/components/ui/Skeleton';
import PasswordStrengthHint from '@/components/auth/PasswordStrengthHint';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <Skeleton className="h-80 lg:col-span-3 rounded-2xl" />
        <Skeleton className="h-[460px] lg:col-span-9 rounded-2xl" />
      </div>
    </div>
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

  // Profile Form State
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

  // Password Form State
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

  // Protect route
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login-register?redirect=/my-dashboard');
    }
  }, [authLoading, isAuthenticated, router]);

  // Sync user data into form when loaded/updated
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
    showToast('Logged out successfully', 'info');
    router.push('/');
  };

  if (authLoading || !isAuthenticated) {
    return <DashboardSkeleton />;
  }

  const savedAvatarSrc =
    user?.avatar && !avatarLoadError ? imageUrl(baseUrl, user.avatar) : '';
  const displayAvatar = avatarPreview || savedAvatarSrc;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: 'My Dashboard' }]} />

      <div className="border-b border-sage pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
          Account
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-navy sm:text-4xl">
          My Dashboard
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 rounded-2xl border border-sage bg-white shadow-xs overflow-hidden">
          <div className="bg-navy text-white p-5 flex items-center gap-3.5">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-cream/50 bg-navy-light flex items-center justify-center">
              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt={user?.name || 'Profile avatar'}
                  onError={() => setAvatarLoadError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-serif text-lg font-bold text-cream">
                  {userInitials}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="font-serif text-base font-bold text-white truncate">
                {user?.name}
              </p>
              <p className="text-xs text-white/75 truncate">{user?.email}</p>
            </div>
          </div>

          <nav aria-label="Dashboard navigation" className="p-2.5 space-y-1">
            <button
              type="button"
              onClick={() => setActiveSection('profile')}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                activeSection === 'profile'
                  ? 'bg-cream text-navy'
                  : 'text-navy/80 hover:bg-cream-soft hover:text-brown'
              }`}
            >
              <FontAwesomeIcon icon={faUser} className="h-4 w-4 text-brown" />
              <span>Profile</span>
            </button>

            <Link
              href="/wishlist"
              className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-navy/80 hover:bg-cream-soft hover:text-brown transition-colors"
            >
              <span className="inline-flex items-center gap-3">
                <FontAwesomeIcon icon={faHeart} className="h-4 w-4 text-brown" />
                <span>Wishlist</span>
              </span>
              <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-navy">
                {wishlistCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setActiveSection('password')}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                activeSection === 'password'
                  ? 'bg-cream text-navy'
                  : 'text-navy/80 hover:bg-cream-soft hover:text-brown'
              }`}
            >
              <FontAwesomeIcon icon={faKey} className="h-4 w-4 text-brown" />
              <span>Change Password</span>
            </button>

            <div className="my-1 border-t border-sage/60" />

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faRightFromBracket} className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Panel */}
        <section className="lg:col-span-9 rounded-2xl border border-sage bg-white p-6 sm:p-8 shadow-xs">
          {activeSection === 'profile' ? (
            <form onSubmit={handleProfileSubmit} noValidate className="space-y-7">
              <div>
                <h2 className="font-serif text-2xl font-bold text-navy">
                  Profile Details
                </h2>
                <p className="mt-1 text-sm text-navy/70">
                  Keep your personal contact details and saved addresses up to date.
                </p>
              </div>

              {profileServerError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  {profileServerError}
                </div>
              )}

              {/* Avatar Upload */}
              <div className="flex flex-wrap items-center gap-5 rounded-xl border border-sage/70 bg-cream-soft/50 p-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-sage bg-navy text-cream flex items-center justify-center">
                  {displayAvatar ? (
                    <img
                      src={displayAvatar}
                      alt={user?.name || 'User avatar'}
                      onError={() => setAvatarLoadError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-serif text-2xl font-bold">
                      {userInitials}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex items-center gap-2 rounded-lg border border-navy bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-navy hover:bg-navy hover:text-white transition-colors cursor-pointer">
                      <FontAwesomeIcon icon={faCamera} className="h-3.5 w-3.5" />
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
                        className="inline-flex items-center gap-1 rounded-lg border border-sage bg-white px-3 py-2 text-xs font-medium text-red-700 hover:border-red-300 cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
                        <span>Cancel Selection</span>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-navy/60">
                    JPG, PNG, or WEBP up to 5 MB.
                  </p>
                  {profileErrors.avatar && (
                    <p className="text-xs text-red-700">{profileErrors.avatar}</p>
                  )}
                </div>
              </div>

              {/* Basic Fields */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="profile-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-navy"
                  >
                    Full Name <span className="text-red-600">*</span>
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
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-navy focus:outline-none ${
                      profileErrors.name
                        ? 'border-red-500 bg-red-50/40'
                        : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
                    }`}
                  />
                  {profileErrors.name && (
                    <p className="text-xs text-red-700">{profileErrors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-navy"
                  >
                    Email Address <span className="text-red-600">*</span>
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
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-navy focus:outline-none ${
                      profileErrors.email
                        ? 'border-red-500 bg-red-50/40'
                        : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
                    }`}
                  />
                  {profileErrors.email && (
                    <p className="text-xs text-red-700">{profileErrors.email}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-navy"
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
                    className="w-full rounded-lg border border-sage bg-cream-soft/30 px-3.5 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:border-brown focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Addresses */}
              <div className="space-y-4 border-t border-sage/70 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-navy flex items-center gap-2">
                      <FontAwesomeIcon
                        icon={faLocationDot}
                        className="h-4 w-4 text-brown"
                      />
                      <span>Saved Addresses</span>
                    </h3>
                    <p className="text-xs text-navy/65">
                      Add or manage delivery addresses on your profile.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addAddress}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-navy bg-white px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-navy hover:bg-navy hover:text-white transition-colors cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                    <span>Add Address</span>
                  </button>
                </div>

                {addresses.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-sage bg-cream-soft/40 p-5 text-center text-sm text-navy/65">
                    No addresses saved yet. Click &ldquo;Add Address&rdquo; to add one.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {addresses.map((addr, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-sage bg-cream-soft/35 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-brown">
                            Address #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeAddress(idx)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                          >
                            <FontAwesomeIcon icon={faTrash} className="h-3 w-3" />
                            <span>Remove</span>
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
                              placeholder="Address Line (House / Street / Area)"
                              aria-label={`Address ${idx + 1} line 1`}
                              className="w-full rounded-lg border border-sage bg-white px-3 py-2 text-sm text-navy placeholder:text-navy/40 focus:border-brown focus:outline-none"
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
                            className="w-full rounded-lg border border-sage bg-white px-3 py-2 text-sm text-navy placeholder:text-navy/40 focus:border-brown focus:outline-none"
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
                              className="w-full rounded-lg border border-sage bg-white px-3 py-2 text-sm text-navy placeholder:text-navy/40 focus:border-brown focus:outline-none"
                            />
                            <input
                              type="text"
                              value={addr.pincode}
                              onChange={(e) =>
                                updateAddressField(idx, 'pincode', e.target.value)
                              }
                              placeholder="Pincode"
                              aria-label={`Address ${idx + 1} pincode`}
                              className="w-full rounded-lg border border-sage bg-white px-3 py-2 text-sm text-navy placeholder:text-navy/40 focus:border-brown focus:outline-none"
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
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-7 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {profileSaving && (
                    <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />
                  )}
                  <span>{profileSaving ? 'Saving...' : 'Save Changes'}</span>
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
                <h2 className="font-serif text-2xl font-bold text-navy">
                  Change Password
                </h2>
                <p className="mt-1 text-sm text-navy/70">
                  Update your password to keep your Livora account secure.
                </p>
              </div>

              {pwServerError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  {pwServerError}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="current-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-navy"
                >
                  Current Password <span className="text-red-600">*</span>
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
                    className={`w-full rounded-lg border px-3.5 py-2.5 pr-11 text-sm text-navy focus:outline-none ${
                      pwErrors.currentPassword
                        ? 'border-red-500 bg-red-50/40'
                        : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/55 hover:text-brown cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={pwVisibility.current ? faEyeSlash : faEye}
                      className="h-4 w-4"
                    />
                  </button>
                </div>
                {pwErrors.currentPassword && (
                  <p className="text-xs text-red-700">{pwErrors.currentPassword}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="new-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-navy"
                >
                  New Password <span className="text-red-600">*</span>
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
                    className={`w-full rounded-lg border px-3.5 py-2.5 pr-11 text-sm text-navy focus:outline-none ${
                      pwErrors.newPassword
                        ? 'border-red-500 bg-red-50/40'
                        : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPwVisibility((p) => ({ ...p, next: !p.next }))
                    }
                    aria-label={
                      pwVisibility.next
                        ? 'Hide new password'
                        : 'Show new password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/55 hover:text-brown cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={pwVisibility.next ? faEyeSlash : faEye}
                      className="h-4 w-4"
                    />
                  </button>
                </div>
                {pwErrors.newPassword && (
                  <p className="text-xs text-red-700">{pwErrors.newPassword}</p>
                )}
              </div>

              <PasswordStrengthHint password={pwForm.newPassword} />

              <div className="space-y-1.5">
                <label
                  htmlFor="confirm-new-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-navy"
                >
                  Confirm New Password <span className="text-red-600">*</span>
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
                    className={`w-full rounded-lg border px-3.5 py-2.5 pr-11 text-sm text-navy focus:outline-none ${
                      pwErrors.confirmPassword
                        ? 'border-red-500 bg-red-50/40'
                        : 'border-sage bg-cream-soft/30 focus:border-brown focus:bg-white'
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/55 hover:text-brown cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={pwVisibility.confirm ? faEyeSlash : faEye}
                      className="h-4 w-4"
                    />
                  </button>
                </div>
                {pwErrors.confirmPassword && (
                  <p className="text-xs text-red-700">{pwErrors.confirmPassword}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={pwSaving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-7 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
              >
                {pwSaving && (
                  <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />
                )}
                <span>{pwSaving ? 'Updating...' : 'Update Password'}</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
