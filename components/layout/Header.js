'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faChevronDown,
  faChevronRight,
  faEnvelope,
  faHeart,
  faMagnifyingGlass,
  faPhone,
  faRightFromBracket,
  faTableColumns,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import api from '@/lib/api';
import { imageUrl } from '@/lib/image';
import {
  buildCategoryTree,
  DEFAULT_SITE_CONFIG,
  normalizeConfiguration,
} from '@/lib/siteConfig';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { useToast } from '@/components/ui/Toast';
import Logo from '@/components/layout/Logo';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, baseUrl: authBaseUrl, isAuthenticated, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { showToast } = useToast();

  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG);
  const [categoryTree, setCategoryTree] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMegaId, setActiveMegaId] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const userMenuRef = useRef(null);

  // Mobile accordion expanded states
  const [expandedCatId, setExpandedCatId] = useState(null);
  const [expandedSubId, setExpandedSubId] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function loadHeaderData() {
      const [configRes, catRes, subRes, subSubRes] = await Promise.allSettled([
        api.get('/configuration'),
        api.get('/categories', { params: { limit: 50 } }),
        api.get('/sub-categories', { params: { limit: 150 } }),
        api.get('/sub-sub-categories', { params: { limit: 300 } }),
      ]);

      if (!mounted) return;

      if (configRes.status === 'fulfilled' && configRes.value?.data?._status) {
        setSiteConfig(normalizeConfiguration(configRes.value.data._data));
      }

      const categories =
        catRes.status === 'fulfilled' && Array.isArray(catRes.value?.data?._data)
          ? catRes.value.data._data
          : [];
      const subCategories =
        subRes.status === 'fulfilled' && Array.isArray(subRes.value?.data?._data)
          ? subRes.value.data._data
          : [];
      const subSubCategories =
        subSubRes.status === 'fulfilled' && Array.isArray(subSubRes.value?.data?._data)
          ? subSubRes.value.data._data
          : [];

      setCategoryTree(buildCategoryTree(categories, subCategories, subSubCategories));
    }

    loadHeaderData();
    return () => {
      mounted = false;
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setActiveMegaId(null);
    setUserMenuOpen(false);
  }, [pathname]);

  // Reset avatar fallback when user avatar changes
  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  // Close user dropdown on outside click or Escape
  useEffect(() => {
    if (!userMenuOpen) return undefined;
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [userMenuOpen]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const visibleNavCategories = useMemo(
    () => categoryTree.slice(0, 5),
    [categoryTree]
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/products');
    }
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    setUserMenuOpen(false);
    showToast('Logged out successfully', 'info');
    router.push('/');
  };

  const userInitials = useMemo(() => {
    const name = user?.name || '';
    return (
      name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'U'
    );
  }, [user?.name]);

  const hasAvatar = Boolean(user?.avatar) && !avatarError;

  const navLinkClass = (href) => {
    const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
    return `px-3 py-4 text-xs font-semibold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 ${
      active ? 'text-brown' : 'text-navy hover:text-brown'
    }`;
  };

  return (
    <>
      <header className="w-full bg-white shadow-xs relative z-40">
        {/* Top Utility Bar */}
        <div className="bg-navy text-white text-xs">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-white/90">
              <span className="hidden sm:inline text-cream/90 font-medium">
                Contact us 24/7:
              </span>
              <a
                href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 hover:text-cream transition-colors"
              >
                <FontAwesomeIcon icon={faPhone} className="h-3 w-3 text-cream" />
                <span>{siteConfig.phone}</span>
              </a>
              <span className="text-white/30" aria-hidden="true">/</span>
              <a
                href={`mailto:${siteConfig.email}`}
                className="inline-flex items-center gap-1.5 hover:text-cream transition-colors"
              >
                <FontAwesomeIcon icon={faEnvelope} className="h-3 w-3 text-cream" />
                <span>{siteConfig.email}</span>
              </a>
            </div>

            <div className="flex items-center gap-3 ml-auto">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/my-dashboard"
                    className="hover:text-cream transition-colors font-medium"
                  >
                    Hi, {user?.name || 'Account'}
                  </Link>
                  <span className="text-white/30" aria-hidden="true">|</span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 hover:text-cream transition-colors cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faRightFromBracket} className="h-3 w-3" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link href="/login-register" className="hover:text-cream transition-colors">
                    Login
                  </Link>
                  <span className="text-white/35">/</span>
                  <Link
                    href="/login-register?tab=register"
                    className="hover:text-cream transition-colors"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="border-b border-sage/70 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            {/* Mobile Hamburger + Brand Logo */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sage text-navy hover:border-brown hover:text-brown lg:hidden cursor-pointer"
              >
                <FontAwesomeIcon icon={faBars} className="h-4 w-4" />
              </button>
              <Logo />
            </div>

            {/* Desktop Search + Action Icons */}
            <div className="flex items-center gap-3 sm:gap-4 flex-1 justify-end">
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="hidden md:flex items-center w-full max-w-sm rounded-lg border border-sage bg-cream-soft/50 focus-within:border-brown focus-within:bg-white transition-colors overflow-hidden"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search furniture, sofas, tables..."
                  aria-label="Search products"
                  className="w-full bg-transparent px-4 py-2 text-sm text-navy placeholder:text-navy/50 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="px-4 py-2.5 text-navy hover:text-brown transition-colors cursor-pointer"
                >
                  <FontAwesomeIcon icon={faMagnifyingGlass} className="h-4 w-4" />
                </button>
              </form>

              {/* Wishlist Icon with Count */}
              <Link
                href="/wishlist"
                aria-label={`Wishlist (${wishlistCount} items)`}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sage bg-white text-navy hover:border-brown hover:text-brown transition-colors"
              >
                <FontAwesomeIcon icon={faHeart} className="h-4 w-4" />
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brown px-1 text-[11px] font-semibold text-white">
                  {wishlistCount}
                </span>
              </Link>

              {/* Login / Account Dropdown */}
              {isAuthenticated ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    aria-label="Account menu"
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-sage bg-white px-2.5 text-navy hover:border-brown transition-colors cursor-pointer"
                  >
                    {hasAvatar ? (
                      <img
                        src={imageUrl(authBaseUrl, user.avatar)}
                        alt={user?.name || 'User avatar'}
                        onError={() => setAvatarError(true)}
                        className="h-7 w-7 rounded-full object-cover border border-sage"
                      />
                    ) : (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy text-xs font-bold text-cream">
                        {userInitials}
                      </span>
                    )}
                    <span className="hidden sm:inline max-w-[110px] truncate text-xs font-semibold">
                      {user?.name?.split(' ')[0] || 'Account'}
                    </span>
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      className={`h-2.5 w-2.5 text-navy/60 transition-transform ${
                        userMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {userMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-sage bg-white py-1.5 shadow-xl z-50"
                    >
                      <div className="border-b border-sage/60 px-4 py-2.5">
                        <p className="text-xs font-semibold text-navy truncate">
                          {user?.name}
                        </p>
                        <p className="text-[11px] text-navy/60 truncate">
                          {user?.email}
                        </p>
                      </div>
                      <Link
                        href="/my-dashboard"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-navy hover:bg-cream-soft hover:text-brown transition-colors"
                      >
                        <FontAwesomeIcon icon={faTableColumns} className="h-3.5 w-3.5 text-brown" />
                        <span>My Dashboard</span>
                      </Link>
                      <Link
                        href="/wishlist"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm text-navy hover:bg-cream-soft hover:text-brown transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <FontAwesomeIcon icon={faHeart} className="h-3.5 w-3.5 text-brown" />
                          <span>Wishlist</span>
                        </span>
                        <span className="rounded-full bg-cream px-2 py-0.5 text-[11px] font-semibold text-navy">
                          {wishlistCount}
                        </span>
                      </Link>
                      <div className="my-1 border-t border-sage/60" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faRightFromBracket} className="h-3.5 w-3.5" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login-register"
                  aria-label="Login or Register"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-sage bg-white px-3 text-navy hover:border-brown hover:text-brown transition-colors"
                >
                  <FontAwesomeIcon icon={faUser} className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wide">
                    Login / Register
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="border-t border-sage/50 px-4 py-2.5 md:hidden bg-cream-soft/40">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="flex items-center rounded-lg border border-sage bg-white overflow-hidden"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search furniture..."
                aria-label="Search products"
                className="w-full bg-transparent px-3.5 py-2 text-sm text-navy placeholder:text-navy/50 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="px-3.5 py-2 text-navy hover:text-brown cursor-pointer"
              >
                <FontAwesomeIcon icon={faMagnifyingGlass} className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Desktop Main Navigation + 3-Level Mega Menu */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:block border-b border-sage bg-white sticky top-0 z-30"
          onMouseLeave={() => setActiveMegaId(null)}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
            <ul className="flex items-center justify-center gap-2">
              <li>
                <Link href="/" className={navLinkClass('/')}>
                  Home
                </Link>
              </li>

              {/* Dynamic Categories with 3-Level Mega Menu */}
              {visibleNavCategories.map((category) => {
                const hasChildren = category.subCategories?.length > 0;
                const isOpen = activeMegaId === category._id;

                return (
                  <li
                    key={category._id}
                    onMouseEnter={() => setActiveMegaId(hasChildren ? category._id : null)}
                  >
                    <Link
                      href={`/categories/${category.slug}`}
                      onFocus={() => setActiveMegaId(hasChildren ? category._id : null)}
                      className={`px-3 py-4 text-xs font-semibold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 ${
                        isOpen || pathname.startsWith(`/categories/${category.slug}`)
                          ? 'text-brown'
                          : 'text-navy hover:text-brown'
                      }`}
                    >
                      <span>{category.name}</span>
                      {hasChildren && (
                        <FontAwesomeIcon
                          icon={faChevronDown}
                          className={`h-2.5 w-2.5 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}

              {/* All Categories Mega Menu trigger if > 5 categories or as catalog shortcut */}
              {categoryTree.length > 5 && (
                <li onMouseEnter={() => setActiveMegaId('all-categories')}>
                  <Link
                    href="/products"
                    className={`px-3 py-4 text-xs font-semibold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 ${
                      activeMegaId === 'all-categories'
                        ? 'text-brown'
                        : 'text-navy hover:text-brown'
                    }`}
                  >
                    <span>All Categories</span>
                    <FontAwesomeIcon icon={faChevronDown} className="h-2.5 w-2.5" />
                  </Link>
                </li>
              )}

              <li>
                <Link href="/about-us" className={navLinkClass('/about-us')}>
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/frequently-questions"
                  className={navLinkClass('/frequently-questions')}
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className={navLinkClass('/contact-us')}>
                  Contact
                </Link>
              </li>
            </ul>

            {/* Mega Menu Dropdown Panel */}
            {activeMegaId && (
              <div className="absolute left-4 right-4 top-full z-40 rounded-b-xl border border-t-0 border-sage bg-white p-6 shadow-xl">
                {activeMegaId === 'all-categories' ? (
                  <div className="grid grid-cols-4 gap-6 max-h-[65vh] overflow-y-auto">
                    {categoryTree.map((cat) => (
                      <div key={cat._id} className="space-y-2">
                        <Link
                          href={`/categories/${cat.slug}`}
                          onClick={() => setActiveMegaId(null)}
                          className="block font-serif text-sm font-bold text-navy hover:text-brown border-b border-sage/60 pb-1.5"
                        >
                          {cat.name}
                        </Link>
                        <ul className="space-y-1.5">
                          {cat.subCategories?.map((sub) => (
                            <li key={sub._id}>
                              <Link
                                href={`/categories/${cat.slug}/${sub.slug}`}
                                onClick={() => setActiveMegaId(null)}
                                className="text-xs font-semibold text-navy/85 hover:text-brown"
                              >
                                {sub.name}
                              </Link>
                              {sub.subSubCategories?.length > 0 && (
                                <ul className="mt-1 pl-2.5 space-y-1 border-l border-sage">
                                  {sub.subSubCategories.map((subSub) => (
                                    <li key={subSub._id}>
                                      <Link
                                        href={`/categories/${cat.slug}/${sub.slug}/${subSub.slug}`}
                                        onClick={() => setActiveMegaId(null)}
                                        className="text-xs text-navy/65 hover:text-brown"
                                      >
                                        {subSub.name}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  (() => {
                    const activeCategory = categoryTree.find(
                      (c) => c._id === activeMegaId
                    );
                    if (!activeCategory || !activeCategory.subCategories?.length) {
                      return null;
                    }
                    return (
                      <div>
                        <div className="mb-4 flex items-center justify-between border-b border-sage/70 pb-3">
                          <div>
                            <h3 className="font-serif text-lg font-bold text-navy">
                              {activeCategory.name}
                            </h3>
                            {activeCategory.description && (
                              <p className="text-xs text-navy/65 line-clamp-1">
                                {activeCategory.description}
                              </p>
                            )}
                          </div>
                          <Link
                            href={`/categories/${activeCategory.slug}`}
                            onClick={() => setActiveMegaId(null)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brown hover:text-navy transition-colors"
                          >
                            <span>View All {activeCategory.name}</span>
                            <FontAwesomeIcon icon={faChevronRight} className="h-2.5 w-2.5" />
                          </Link>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-h-[60vh] overflow-y-auto">
                          {activeCategory.subCategories.map((sub) => (
                            <div key={sub._id} className="space-y-2">
                              <Link
                                href={`/categories/${activeCategory.slug}/${sub.slug}`}
                                onClick={() => setActiveMegaId(null)}
                                className="block font-serif text-sm font-bold text-navy hover:text-brown transition-colors"
                              >
                                {sub.name}
                              </Link>
                              {sub.subSubCategories?.length > 0 ? (
                                <ul className="space-y-1.5">
                                  {sub.subSubCategories.map((subSub) => (
                                    <li key={subSub._id}>
                                      <Link
                                        href={`/categories/${activeCategory.slug}/${sub.slug}/${subSub.slug}`}
                                        onClick={() => setActiveMegaId(null)}
                                        className="text-xs text-navy/75 hover:text-brown transition-colors block py-0.5"
                                      >
                                        {subSub.name}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-xs text-navy/50">
                                  Explore {sub.name}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Mobile Drawer with 3-Level Accordion Menu */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-navy/55 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />

          <aside className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-sage px-4 py-3.5 bg-cream-soft">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-sage bg-white text-navy hover:text-brown cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {/* Mobile Search */}
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center rounded-lg border border-sage bg-cream-soft/50 overflow-hidden"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full bg-transparent px-3 py-2 text-sm text-navy placeholder:text-navy/50 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="px-3 py-2 text-navy hover:text-brown cursor-pointer"
                >
                  <FontAwesomeIcon icon={faMagnifyingGlass} className="h-4 w-4" />
                </button>
              </form>

              {/* Main Links + 3-Level Accordion Categories */}
              <nav aria-label="Mobile menu" className="divide-y divide-sage/60">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-sm font-semibold text-navy hover:text-brown"
                >
                  Home
                </Link>

                {categoryTree.map((cat) => {
                  const hasSubs = cat.subCategories?.length > 0;
                  const isCatExpanded = expandedCatId === cat._id;

                  return (
                    <div key={cat._id} className="py-1">
                      <div className="flex items-center justify-between">
                        <Link
                          href={`/categories/${cat.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="py-2.5 text-sm font-semibold text-navy hover:text-brown flex-1"
                        >
                          {cat.name}
                        </Link>
                        {hasSubs && (
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedCatId(isCatExpanded ? null : cat._id);
                              setExpandedSubId(null);
                            }}
                            aria-expanded={isCatExpanded}
                            aria-label={`Toggle ${cat.name} subcategories`}
                            className="p-2 text-navy/70 hover:text-brown cursor-pointer"
                          >
                            <FontAwesomeIcon
                              icon={faChevronDown}
                              className={`h-3 w-3 transition-transform ${
                                isCatExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {hasSubs && isCatExpanded && (
                        <div className="mb-2 ml-3 border-l border-sage pl-3 space-y-1">
                          {cat.subCategories.map((sub) => {
                            const hasSubSubs = sub.subSubCategories?.length > 0;
                            const isSubExpanded = expandedSubId === sub._id;

                            return (
                              <div key={sub._id}>
                                <div className="flex items-center justify-between">
                                  <Link
                                    href={`/categories/${cat.slug}/${sub.slug}`}
                                    onClick={() => setMobileOpen(false)}
                                    className="py-1.5 text-xs font-semibold text-navy/85 hover:text-brown flex-1"
                                  >
                                    {sub.name}
                                  </Link>
                                  {hasSubSubs && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedSubId(isSubExpanded ? null : sub._id)
                                      }
                                      aria-expanded={isSubExpanded}
                                      aria-label={`Toggle ${sub.name} items`}
                                      className="p-1.5 text-navy/60 hover:text-brown cursor-pointer"
                                    >
                                      <FontAwesomeIcon
                                        icon={faChevronDown}
                                        className={`h-2.5 w-2.5 transition-transform ${
                                          isSubExpanded ? 'rotate-180' : ''
                                        }`}
                                      />
                                    </button>
                                  )}
                                </div>

                                {hasSubSubs && isSubExpanded && (
                                  <ul className="mb-1.5 ml-2.5 border-l border-sage/70 pl-2.5 space-y-1">
                                    {sub.subSubCategories.map((subSub) => (
                                      <li key={subSub._id}>
                                        <Link
                                          href={`/categories/${cat.slug}/${sub.slug}/${subSub.slug}`}
                                          onClick={() => setMobileOpen(false)}
                                          className="block py-1 text-xs text-navy/70 hover:text-brown"
                                        >
                                          {subSub.name}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

                <Link
                  href="/products"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-sm font-semibold text-navy hover:text-brown"
                >
                  All Products
                </Link>
                <Link
                  href="/about-us"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-sm font-semibold text-navy hover:text-brown"
                >
                  About Us
                </Link>
                <Link
                  href="/frequently-questions"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-sm font-semibold text-navy hover:text-brown"
                >
                  FAQ
                </Link>
                <Link
                  href="/contact-us"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-sm font-semibold text-navy hover:text-brown"
                >
                  Contact
                </Link>
              </nav>
            </div>

            {/* Mobile Drawer Footer */}
            <div className="border-t border-sage bg-cream-soft/70 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <Link
                  href="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 font-semibold text-navy hover:text-brown"
                >
                  <FontAwesomeIcon icon={faHeart} className="h-3.5 w-3.5 text-brown" />
                  <span>Wishlist ({wishlistCount})</span>
                </Link>
                {isAuthenticated ? (
                  <div className="flex items-center gap-3">
                    <Link
                      href="/my-dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-1.5 font-semibold text-navy hover:text-brown"
                    >
                      <FontAwesomeIcon icon={faTableColumns} className="h-3.5 w-3.5" />
                      <span>My Dashboard</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1 font-semibold text-red-700 hover:text-red-800 cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faRightFromBracket} className="h-3 w-3" />
                      <span>Logout</span>
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login-register"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1.5 font-semibold text-navy hover:text-brown"
                  >
                    <FontAwesomeIcon icon={faUser} className="h-3.5 w-3.5" />
                    <span>Login / Register</span>
                  </Link>
                )}
              </div>
              <p className="text-navy/70">
                {siteConfig.phone} • {siteConfig.email}
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
