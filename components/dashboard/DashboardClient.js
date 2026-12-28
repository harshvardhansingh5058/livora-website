'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faChevronRight,
  faEye,
  faEyeSlash,
  faGear,
  faHeadset,
  faHeart,
  faHouse,
  faLocationDot,
  faLock,
  faMagnifyingGlass,
  faPen,
  faPlus,
  faRightFromBracket,
  faShieldHalved,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { useToast } from '@/components/ui/Toast';
import api, { getApiErrorMessage } from '@/lib/api';
import { formatPrice, getProductPricing } from '@/lib/format';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { STRONG_PASSWORD_REGEX } from '@/lib/password';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import Logo from '@/components/layout/Logo';
import { Skeleton } from '@/components/ui/Skeleton';
import PasswordStrengthHint from '@/components/auth/PasswordStrengthHint';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SparkleMark({ className = 'h-4 w-4' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

function DashboardSkeleton() {
  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-5">
        <Skeleton className="h-5 w-44" />
        <div className="rounded-[6px] border border-border bg-white overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-[228px_minmax(0,1fr)]">
            <div className="border-b border-border bg-surface p-5 space-y-4 lg:border-b-0 lg:border-r">
              <Skeleton className="h-7 w-28" />
              <div className="space-y-2 pt-2">
                <Skeleton className="h-10 w-full rounded-[6px]" />
                <Skeleton className="h-10 w-full rounded-[6px]" />
                <Skeleton className="h-10 w-full rounded-[6px]" />
                <Skeleton className="h-10 w-full rounded-[6px]" />
              </div>
              <Skeleton className="h-24 w-full rounded-[6px] mt-6" />
            </div>
            <div className="p-5 md:p-7 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <Skeleton className="h-10 w-64 rounded-[6px]" />
                <Skeleton className="h-9 w-20 rounded-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-9 w-56" />
                <Skeleton className="h-4 w-72" />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Skeleton className="h-24 rounded-[6px]" />
                <Skeleton className="h-24 rounded-[6px]" />
                <Skeleton className="h-24 rounded-[6px]" />
              </div>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <Skeleton className="h-56 rounded-[6px] lg:col-span-7" />
                <Skeleton className="h-56 rounded-[6px] lg:col-span-5" />
              </div>
            </div>
          </div>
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
  const {
    items: wishlistItems,
    baseUrl: wishlistBaseUrl,
    loading: wishlistLoading,
    count: wishlistCount,
  } = useWishlist();
  const { showToast } = useToast();

  const [activeSection, setActiveSection] = useState('dashboard');
  const [quickSearch, setQuickSearch] = useState('');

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

  const firstName = useMemo(() => {
    const name = (user?.name || '').trim();
    return name ? name.split(/\s+/)[0] : 'there';
  }, [user?.name]);

  const savedAddresses = useMemo(() => {
    if (!Array.isArray(user?.address)) return [];
    return user.address.filter(
      (addr) => addr?.line1 || addr?.city || addr?.state || addr?.pincode
    );
  }, [user?.address]);

  const primaryAddressText = useMemo(() => {
    const first = savedAddresses[0];
    if (!first) return '';
    return [first.line1, first.city, first.state, first.pincode]
      .filter(Boolean)
      .join(', ');
  }, [savedAddresses]);

  const profileCompleteness = useMemo(() => {
    const checks = [
      Boolean(user?.name?.trim()),
      Boolean(user?.email?.trim()),
      Boolean(user?.phone?.trim()),
      savedAddresses.length > 0,
      Boolean(user?.avatar),
    ];
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  }, [user?.name, user?.email, user?.phone, user?.avatar, savedAddresses.length]);

  const recentWishlist = useMemo(
    () => wishlistItems.slice(0, 3),
    [wishlistItems]
  );

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const trimmed = quickSearch.trim();
    if (trimmed) {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/products');
    }
  };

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
    if (Object.keys(errors).length > 0) {
      if (activeSection === 'addresses') {
        setActiveSection('profile');
        showToast('Please check your name and email in Account Settings.', 'error');
      }
      return;
    }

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

  const navItemClass = (isActive) =>
    `flex items-center gap-2.5 rounded-[6px] px-3.5 py-2.5 text-[13px] transition-colors duration-150 shrink-0 lg:w-full cursor-pointer ${
      isActive
        ? 'bg-navy text-white font-medium shadow-[0_2px_8px_rgba(10,41,71,0.18)]'
        : 'text-body font-medium hover:bg-white hover:text-navy'
    }`;

  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-5">
        <Breadcrumb items={[{ label: 'My Dashboard' }]} />

        <div className="rounded-[6px] border border-border bg-white shadow-[0_2px_18px_rgba(10,41,71,0.04)] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-[228px_minmax(0,1fr)]">
            {/* Left Sidebar */}
            <aside className="flex flex-col border-b border-border bg-surface p-4 lg:border-b-0 lg:border-r lg:p-5">
              <div className="hidden lg:flex items-center pb-5 px-2">
                <Logo size="sm" />
              </div>

              <nav
                aria-label="Dashboard navigation"
                className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden"
              >
                <button
                  type="button"
                  onClick={() => setActiveSection('dashboard')}
                  className={navItemClass(activeSection === 'dashboard')}
                >
                  <FontAwesomeIcon
                    icon={faHouse}
                    className={`h-3.5 w-3.5 shrink-0 ${
                      activeSection === 'dashboard' ? 'text-white' : 'text-muted'
                    }`}
                  />
                  <span>Dashboard</span>
                </button>

                <Link
                  href="/wishlist"
                  className={`${navItemClass(false)} justify-between`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <FontAwesomeIcon
                      icon={faHeart}
                      className="h-3.5 w-3.5 shrink-0 text-muted"
                    />
                    <span>Wishlist</span>
                  </span>
                  <span className="ml-2 inline-flex min-w-[20px] items-center justify-center rounded-full bg-white border border-border px-1.5 py-0.5 text-[11px] font-bold leading-none text-navy">
                    {wishlistCount}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setActiveSection('addresses')}
                  className={navItemClass(activeSection === 'addresses')}
                >
                  <FontAwesomeIcon
                    icon={faLocationDot}
                    className={`h-3.5 w-3.5 shrink-0 ${
                      activeSection === 'addresses' ? 'text-white' : 'text-muted'
                    }`}
                  />
                  <span>Addresses</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('profile')}
                  className={navItemClass(activeSection === 'profile')}
                >
                  <FontAwesomeIcon
                    icon={faGear}
                    className={`h-3.5 w-3.5 shrink-0 ${
                      activeSection === 'profile' ? 'text-white' : 'text-muted'
                    }`}
                  />
                  <span>Account Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('password')}
                  className={navItemClass(activeSection === 'password')}
                >
                  <FontAwesomeIcon
                    icon={faLock}
                    className={`h-3.5 w-3.5 shrink-0 ${
                      activeSection === 'password' ? 'text-white' : 'text-muted'
                    }`}
                  />
                  <span>Password</span>
                </button>

                <Link href="/contact-us" className={navItemClass(false)}>
                  <FontAwesomeIcon
                    icon={faHeadset}
                    className="h-3.5 w-3.5 shrink-0 text-muted"
                  />
                  <span>Help &amp; Support</span>
                </Link>
              </nav>

              <div className="hidden lg:block my-4 border-t border-border" />

              <button
                type="button"
                onClick={handleLogout}
                className="hidden lg:flex w-full items-center gap-2.5 rounded-[6px] px-3.5 py-2.5 text-[13px] font-medium text-body hover:bg-white hover:text-navy transition-colors duration-150 cursor-pointer"
              >
                <FontAwesomeIcon
                  icon={faRightFromBracket}
                  className="h-3.5 w-3.5 shrink-0 text-muted"
                />
                <span>Log Out</span>
              </button>

              {/* Bottom Thank-You Card */}
              <div className="hidden lg:flex mt-auto pt-5">
                <div className="w-full rounded-[6px] border border-border bg-white px-4 py-4 text-center space-y-2">
                  <span className="mx-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface text-navy border border-[#E8D8BC]">
                    <SparkleMark className="h-4 w-4" />
                  </span>
                  <p className="text-[12px] leading-[1.45] text-body">
                    Thank you for being with{' '}
                    <span className="font-serif font-bold text-navy">
                      Livora
                    </span>
                  </p>
                </div>
              </div>
            </aside>

            {/* Right Main Panel */}
            <div className="flex flex-col bg-white">
              {/* Top Utility Bar inside Dashboard */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 md:px-7">
                <form
                  onSubmit={handleQuickSearch}
                  role="search"
                  className="flex h-9 w-full max-w-[280px] items-center rounded-[6px] border border-border bg-surface px-3 focus-within:border-navy focus-within:bg-white transition-colors duration-150"
                >
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    className="h-3.5 w-3.5 shrink-0 text-muted"
                  />
                  <input
                    type="search"
                    value={quickSearch}
                    onChange={(e) => setQuickSearch(e.target.value)}
                    placeholder="Search products..."
                    aria-label="Search products from dashboard"
                    className="w-full bg-transparent px-2.5 text-[12px] text-navy placeholder:text-muted focus:outline-none"
                  />
                </form>

                <div className="flex items-center gap-2.5 ml-auto">
                  <Link
                    href="/wishlist"
                    aria-label={`Saved wishlist (${wishlistCount} items)`}
                    className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-navy hover:border-navy transition-colors duration-150"
                  >
                    <FontAwesomeIcon icon={faHeart} className="h-3.5 w-3.5" />
                    {wishlistCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-navy ring-2 ring-white" />
                    )}
                  </Link>

                  <button
                    type="button"
                    onClick={() => setActiveSection('profile')}
                    aria-label="Open account settings"
                    className="h-9 w-9 overflow-hidden rounded-full border border-border bg-navy text-white flex items-center justify-center hover:opacity-90 transition-opacity duration-150 cursor-pointer"
                  >
                    {displayAvatar ? (
                      <img
                        src={displayAvatar}
                        alt={user?.name || 'Profile avatar'}
                        onError={() => setAvatarLoadError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-[12px] font-bold">
                        {userInitials}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Panel Body */}
              <div className="p-5 md:p-7 space-y-6 text-left">
                {activeSection === 'dashboard' && (
                  <>
                    {/* Greeting Hero */}
                    <div className="relative overflow-hidden rounded-[6px] border border-border bg-surface px-5 py-6 md:px-6 md:py-7">
                      <svg
                        viewBox="0 0 320 120"
                        fill="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-4 -bottom-4 h-[130px] w-[280px] opacity-80"
                      >
                        <path
                          d="M40 120C95 52 195 22 320 40V120H40Z"
                          fill="#E8D8BC"
                          fillOpacity="0.45"
                        />
                        <path
                          d="M110 120C165 68 238 50 320 68V120H110Z"
                          fill="#0A2947"
                          fillOpacity="0.08"
                        />
                      </svg>

                      <div className="relative z-10 space-y-1.5">
                        <h1 className="font-serif text-[26px] md:text-[30px] font-bold text-navy leading-[1.15]">
                          Hello, {firstName}!
                        </h1>
                        <p className="inline-flex items-center gap-1.5 text-[13px] md:text-[14px] text-body">
                          <span>Have a great day ahead. Welcome back to Livora.</span>
                          <SparkleMark className="h-3.5 w-3.5 text-navy shrink-0" />
                        </p>
                      </div>
                    </div>

                    {/* 3 Stat Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <Link
                        href="/wishlist"
                        className="group flex items-center gap-3.5 rounded-[6px] border border-border bg-white p-4 hover:border-navy transition-colors duration-150"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-navy group-hover:bg-navy group-hover:text-white transition-colors duration-150">
                          <FontAwesomeIcon icon={faHeart} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] text-muted truncate">
                            Wishlist Items
                          </p>
                          <p className="font-serif text-[22px] font-bold text-navy leading-tight">
                            {wishlistCount}
                          </p>
                        </div>
                        <FontAwesomeIcon
                          icon={faChevronRight}
                          className="h-3 w-3 shrink-0 text-muted group-hover:text-navy group-hover:translate-x-0.5 transition-all duration-150"
                        />
                      </Link>

                      <button
                        type="button"
                        onClick={() => setActiveSection('addresses')}
                        className="group flex items-center gap-3.5 rounded-[6px] border border-border bg-white p-4 text-left hover:border-navy transition-colors duration-150 cursor-pointer"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-navy group-hover:bg-navy group-hover:text-white transition-colors duration-150">
                          <FontAwesomeIcon
                            icon={faLocationDot}
                            className="h-4 w-4"
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] text-muted truncate">
                            Saved Addresses
                          </p>
                          <p className="font-serif text-[22px] font-bold text-navy leading-tight">
                            {savedAddresses.length}
                          </p>
                        </div>
                        <FontAwesomeIcon
                          icon={faChevronRight}
                          className="h-3 w-3 shrink-0 text-muted group-hover:text-navy group-hover:translate-x-0.5 transition-all duration-150"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveSection('profile')}
                        className="group flex items-center gap-3.5 rounded-[6px] border border-border bg-white p-4 text-left hover:border-navy transition-colors duration-150 cursor-pointer"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-navy group-hover:bg-navy group-hover:text-white transition-colors duration-150">
                          <FontAwesomeIcon
                            icon={faShieldHalved}
                            className="h-4 w-4"
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] text-muted truncate">
                            Profile Complete
                          </p>
                          <p className="font-serif text-[22px] font-bold text-navy leading-tight">
                            {profileCompleteness}%
                          </p>
                        </div>
                        <FontAwesomeIcon
                          icon={faChevronRight}
                          className="h-3 w-3 shrink-0 text-muted group-hover:text-navy group-hover:translate-x-0.5 transition-all duration-150"
                        />
                      </button>
                    </div>

                    {/* Bottom 2-Column Row */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                      {/* Left: Saved Wishlist Preview */}
                      <div className="lg:col-span-7 rounded-[6px] border border-border bg-white p-5 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <h2 className="font-serif text-[18px] font-bold text-navy">
                            Saved Wishlist
                          </h2>
                          <Link
                            href="/wishlist"
                            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-navy hover:underline"
                          >
                            <span>View All</span>
                            <FontAwesomeIcon
                              icon={faArrowRight}
                              className="h-3 w-3"
                            />
                          </Link>
                        </div>

                        {wishlistLoading ? (
                          <div className="space-y-3">
                            {[0, 1].map((idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-3 py-2"
                              >
                                <Skeleton className="h-14 w-14 rounded-[4px] shrink-0" />
                                <div className="flex-1 space-y-2">
                                  <Skeleton className="h-3.5 w-2/3" />
                                  <Skeleton className="h-3 w-1/3" />
                                </div>
                                <Skeleton className="h-6 w-20 rounded-full" />
                              </div>
                            ))}
                          </div>
                        ) : recentWishlist.length > 0 ? (
                          <div className="divide-y divide-border">
                            {recentWishlist.map((item) => {
                              const { displayPrice } = getProductPricing(item);
                              const inStock =
                                item.in_stock !== undefined
                                  ? Boolean(item.in_stock)
                                  : Number(item.stock ?? 1) > 0;
                              const href = item.slug
                                ? `/product-details/${item.slug}`
                                : '/products';

                              return (
                                <Link
                                  key={item._id}
                                  href={href}
                                  className="group flex items-center gap-3.5 py-3 first:pt-1 last:pb-1"
                                >
                                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[4px] border border-border bg-surface">
                                    <img
                                      src={imageUrl(wishlistBaseUrl, item.image)}
                                      alt={item.name || 'Wishlist product'}
                                      loading="lazy"
                                      onError={(e) => {
                                        e.currentTarget.src = PLACEHOLDER_IMAGE;
                                      }}
                                      className="h-full w-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[13px] font-medium text-navy truncate group-hover:underline">
                                      {item.name || 'Furniture Item'}
                                    </p>
                                    <p className="text-[12px] text-muted">
                                      {formatPrice(displayPrice)}
                                    </p>
                                  </div>
                                  <span
                                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium ${
                                      inStock
                                        ? 'border border-border bg-surface text-navy'
                                        : 'bg-btn-grey text-muted'
                                    }`}
                                  >
                                    {inStock ? 'In Stock' : 'Out of Stock'}
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="rounded-[4px] border border-border bg-surface px-4 py-7 text-center space-y-2.5">
                            <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-white border border-border text-muted">
                              <FontAwesomeIcon
                                icon={faHeart}
                                className="h-4 w-4"
                              />
                            </span>
                            <p className="text-[13px] text-body">
                              No saved items yet.
                            </p>
                            <Link
                              href="/products"
                              className="inline-flex h-9 items-center rounded-[2px] border border-navy bg-white px-4 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
                            >
                              Explore Products
                            </Link>
                          </div>
                        )}
                      </div>

                      {/* Right: Profile Summary Card */}
                      <div className="lg:col-span-5 flex flex-col justify-between gap-5 rounded-[6px] border border-border bg-white p-5">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3.5">
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-border bg-navy text-white flex items-center justify-center">
                              {displayAvatar ? (
                                <img
                                  src={displayAvatar}
                                  alt={user?.name || 'Profile avatar'}
                                  onError={() => setAvatarLoadError(true)}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <span className="font-serif text-[22px] font-bold">
                                  {userInitials}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-serif text-[18px] font-bold text-navy leading-snug truncate">
                                {user?.name}
                              </p>
                              <p className="text-[12px] text-muted truncate">
                                {user?.email}
                              </p>
                              {user?.phone && (
                                <p className="mt-0.5 text-[12px] text-body truncate">
                                  {user.phone}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="border-t border-border pt-3.5 space-y-1">
                            <p className="text-[11px] font-medium uppercase tracking-[0.5px] text-muted">
                              Primary Address
                            </p>
                            <p className="text-[12px] leading-[1.5] text-body line-clamp-2">
                              {primaryAddressText || 'No address saved yet.'}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveSection('profile')}
                          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] border border-navy bg-white px-4 text-[12px] font-medium text-navy hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer"
                        >
                          <FontAwesomeIcon icon={faPen} className="h-3 w-3" />
                          <span>Edit Profile</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {activeSection === 'addresses' && (
                  <form
                    onSubmit={handleProfileSubmit}
                    noValidate
                    className="space-y-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                      <div>
                        <h1 className="font-serif text-[22px] md:text-[24px] font-bold text-navy">
                          Saved Addresses
                        </h1>
                        <p className="mt-1 text-[13px] text-muted">
                          Add, update, or remove delivery addresses on your account.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={addAddress}
                        className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-navy bg-white px-4 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                        <span>Add Address</span>
                      </button>
                    </div>

                    {profileServerError && (
                      <div
                        role="alert"
                        className="rounded-[2px] border border-navy bg-surface px-4 py-3 text-[13px] font-medium text-navy"
                      >
                        {profileServerError}
                      </div>
                    )}

                    {addresses.length === 0 ? (
                      <div className="rounded-[6px] border border-border bg-surface p-6 text-center space-y-2">
                        <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-white border border-border text-muted">
                          <FontAwesomeIcon
                            icon={faLocationDot}
                            className="h-4 w-4"
                          />
                        </span>
                        <p className="text-[13px] text-body">
                          No addresses saved yet.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {addresses.map((addr, idx) => (
                          <div
                            key={idx}
                            className="rounded-[6px] border border-border bg-surface p-4 md:p-5 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[12px] font-medium uppercase tracking-[0.5px] text-muted">
                                Address {idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeAddress(idx)}
                                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-navy hover:underline cursor-pointer"
                              >
                                <FontAwesomeIcon
                                  icon={faTrash}
                                  className="h-3 w-3"
                                />
                                <span>Remove</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div className="sm:col-span-2">
                                <input
                                  type="text"
                                  value={addr.line1}
                                  onChange={(e) =>
                                    updateAddressField(
                                      idx,
                                      'line1',
                                      e.target.value
                                    )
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
                                    updateAddressField(
                                      idx,
                                      'state',
                                      e.target.value
                                    )
                                  }
                                  placeholder="State"
                                  aria-label={`Address ${idx + 1} state`}
                                  className="h-11 w-full rounded-[2px] border border-border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
                                />
                                <input
                                  type="text"
                                  value={addr.pincode}
                                  onChange={(e) =>
                                    updateAddressField(
                                      idx,
                                      'pincode',
                                      e.target.value
                                    )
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

                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="h-11 inline-flex items-center justify-center rounded-[2px] bg-navy px-7 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 disabled:opacity-60 cursor-pointer"
                      >
                        {profileSaving ? 'Saving...' : 'Save Addresses'}
                      </button>
                    </div>
                  </form>
                )}

                {activeSection === 'profile' && (
                  <form
                    onSubmit={handleProfileSubmit}
                    noValidate
                    className="space-y-6"
                  >
                    <div className="border-b border-border pb-4">
                      <h1 className="font-serif text-[22px] md:text-[24px] font-bold text-navy">
                        Account Settings
                      </h1>
                      <p className="mt-1 text-[13px] text-muted">
                        Update your profile photo, name, and contact details.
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
                    <div className="flex flex-wrap items-center gap-4 rounded-[6px] border border-border bg-surface p-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-border bg-navy text-white flex items-center justify-center">
                        {displayAvatar ? (
                          <img
                            src={displayAvatar}
                            alt={user?.name || 'User avatar'}
                            onError={() => setAvatarLoadError(true)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-serif text-[20px] font-bold">
                            {userInitials}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex h-10 items-center rounded-[2px] border border-navy bg-white px-4 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer">
                            <span>
                              {displayAvatar ? 'Change Avatar' : 'Upload Avatar'}
                            </span>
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
                            setProfileForm((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }));
                            if (profileErrors.name) {
                              setProfileErrors((prev) => ({
                                ...prev,
                                name: '',
                              }));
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
                            setProfileForm((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }));
                            if (profileErrors.email) {
                              setProfileErrors((prev) => ({
                                ...prev,
                                email: '',
                              }));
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
                            setProfileForm((prev) => ({
                              ...prev,
                              phone: e.target.value,
                            }))
                          }
                          placeholder="+91 98765 43210"
                          className="h-11 w-full rounded-[2px] border border-border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="h-11 inline-flex items-center justify-center rounded-[2px] bg-navy px-7 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 disabled:opacity-60 cursor-pointer"
                      >
                        {profileSaving ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSection('addresses')}
                        className="h-11 inline-flex items-center justify-center rounded-[2px] border border-border bg-white px-5 text-[12px] font-medium text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
                      >
                        Manage Addresses
                      </button>
                    </div>
                  </form>
                )}

                {activeSection === 'password' && (
                  <form
                    onSubmit={handlePasswordSubmit}
                    noValidate
                    className="max-w-lg space-y-5"
                  >
                    <div className="border-b border-border pb-4">
                      <h1 className="font-serif text-[22px] md:text-[24px] font-bold text-navy">
                        Change Password
                      </h1>
                      <p className="mt-1 text-[13px] text-muted">
                        Keep your Livora account secure with a strong password.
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
                              setPwErrors((prev) => ({
                                ...prev,
                                currentPassword: '',
                              }));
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
                            setPwVisibility((p) => ({
                              ...p,
                              current: !p.current,
                            }))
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
                              setPwErrors((prev) => ({
                                ...prev,
                                newPassword: '',
                              }));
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
                            pwVisibility.next
                              ? 'Hide new password'
                              : 'Show new password'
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
                            setPwVisibility((p) => ({
                              ...p,
                              confirm: !p.confirm,
                            }))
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

                {/* Mobile Logout */}
                <div className="border-t border-border pt-4 lg:hidden">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 text-[13px] font-medium text-body hover:text-navy cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={faRightFromBracket}
                      className="h-3.5 w-3.5"
                    />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
