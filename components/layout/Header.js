'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faCartShopping,
  faChevronDown,
  faHeart,
  faMagnifyingGlass,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { imageUrl } from '@/lib/image';
import {
  DEFAULT_SITE_CONFIG,
  fetchCategoryTreeCached,
  fetchSiteConfigCached,
} from '@/lib/siteConfig';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/components/ui/Toast';
import { useFocusTrap } from '@/lib/useFocusTrap';
import Container from '@/components/ui/Container';
import Logo from '@/components/layout/Logo';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, baseUrl: authBaseUrl, isAuthenticated, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { itemCount: cartCount, lastAddedAt, openDrawer } = useCart();
  const { showToast } = useToast();
  const [cartBounce, setCartBounce] = useState(false);

  useEffect(() => {
    if (!lastAddedAt) return;
    setCartBounce(true);
    const timer = setTimeout(() => setCartBounce(false), 450);
    return () => clearTimeout(timer);
  }, [lastAddedAt]);

  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG);
  const [categoryTree, setCategoryTree] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMegaId, setActiveMegaId] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);
  const mobileDrawerRef = useRef(null);

  useFocusTrap(mobileOpen, mobileDrawerRef, () => setMobileOpen(false));

  const [expandedCatId, setExpandedCatId] = useState(null);
  const [expandedSubId, setExpandedSubId] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function loadHeaderData() {
      const [config, tree] = await Promise.all([
        fetchSiteConfigCached(),
        fetchCategoryTreeCached(),
      ]);

      if (!mounted) return;
      setSiteConfig(config);
      setCategoryTree(tree);
    }

    loadHeaderData();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveMegaId(null);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 110);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    showToast('Logged out', 'info');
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

  const getNavItemClass = (active) =>
    `nav-link-hover py-3.5 text-[12px] leading-none uppercase tracking-[0.5px] transition-colors duration-150 inline-flex items-center gap-1.5 border-b-2 hover:font-bold hover:text-navy ${
      active
        ? 'border-navy font-bold text-navy'
        : 'border-transparent font-medium text-body'
    }`;

  const navLinkClass = (href) => {
    const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
    return getNavItemClass(active);
  };

  return (
    <>
      {/* 1. Top Bar */}
      <div className="livora-outer bg-white border-b border-border text-[11px] text-body relative z-40">
        <Container className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="hidden sm:inline">Support 10am to 7pm:</span>
              <a
                href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}
                className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
              >
                {siteConfig.phone}
              </a>
              <span className="text-border" aria-hidden="true">/</span>
              <a
                href={`mailto:${siteConfig.email}`}
                className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
              >
                {siteConfig.email}
              </a>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/my-dashboard"
                    className="nav-link-hover inline-block font-medium text-navy hover:font-bold hover:underline"
                  >
                    {user?.name || 'Account'}
                  </Link>
                  <span className="text-border" aria-hidden="true">/</span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150 cursor-pointer"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login-register"
                    className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
                  >
                    Login
                  </Link>
                  <span className="text-border" aria-hidden="true">/</span>
                  <Link
                    href="/login-register?tab=register"
                    className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </Container>
        </div>

        {/* 2. Logo Row (sticky on mobile/tablet, scrolls on desktop) */}
        <header className="livora-outer border-b border-border bg-white sticky top-0 z-40 lg:static lg:z-auto">
          <Container className="flex items-center justify-between gap-4 py-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-border text-navy hover:border-navy transition-colors duration-150 lg:hidden cursor-pointer"
              >
                <FontAwesomeIcon icon={faBars} className="h-4 w-4" />
              </button>
              <Logo />
            </div>

            <div className="flex items-center gap-3">
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="hidden md:flex items-center w-[240px] h-10 rounded-[2px] border border-border bg-white focus-within:border-navy transition-colors duration-150 overflow-hidden"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search product..."
                  aria-label="Search products"
                  className="w-full h-full bg-transparent px-3 text-[12px] text-navy placeholder:text-muted focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="h-full px-3 text-navy hover:opacity-75 transition-opacity duration-150 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5" />
                </button>
              </form>

              <Link
                href="/wishlist"
                aria-label={`Wishlist (${wishlistCount} items)`}
                className="nav-link-hover relative inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy transition-colors duration-150"
              >
                <FontAwesomeIcon icon={faHeart} className="h-4 w-4" />
                <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-navy px-1 text-[11px] font-medium text-white">
                  {wishlistCount}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
                    openDrawer();
                  } else {
                    router.push('/cart');
                  }
                }}
                aria-label={`Cart (${cartCount} items)`}
                className="nav-link-hover relative inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
              >
                <FontAwesomeIcon
                  icon={faCartShopping}
                  className={`h-4 w-4 ${cartBounce ? 'animate-cart-bounce' : ''}`}
                />
                <span
                  className={`absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-navy px-1 text-[11px] font-medium text-white ${
                    cartBounce ? 'animate-cart-bounce' : ''
                  }`}
                >
                  {cartCount}
                </span>
              </button>

              {isAuthenticated ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    aria-label="Account menu"
                    className="nav-link-hover inline-flex h-10 items-center gap-2 rounded-[2px] border border-border bg-white px-2.5 text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
                  >
                    {hasAvatar ? (
                      <img
                        src={imageUrl(authBaseUrl, user.avatar)}
                        alt={user?.name || 'User avatar'}
                        onError={() => setAvatarError(true)}
                        className="h-6 w-6 rounded-full object-cover border border-border"
                      />
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
                        {userInitials}
                      </span>
                    )}
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      className={`h-2.5 w-2.5 text-muted transition-transform duration-150 ${
                        userMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {userMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full mt-1.5 w-52 rounded-[2px] border border-border bg-white py-1 shadow-[0_2px_10px_rgba(0,0,0,0.08)] z-50"
                    >
                      <div className="border-b border-border px-3.5 py-2.5">
                        <p className="text-[12px] font-bold text-navy truncate">
                          {user?.name}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {user?.email}
                        </p>
                      </div>
                      <Link
                        href="/my-dashboard"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-3.5 py-2 text-[12px] text-body hover:bg-surface hover:font-bold hover:text-navy transition-colors duration-150"
                      >
                        My Dashboard
                      </Link>
                      <Link
                        href="/wishlist"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2 text-[12px] text-body hover:bg-surface hover:font-bold hover:text-navy transition-colors duration-150"
                      >
                        <span>Wishlist</span>
                        <span className="text-[11px] text-muted">
                          {wishlistCount}
                        </span>
                      </Link>
                      <Link
                        href="/orders"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-3.5 py-2 text-[12px] text-body hover:bg-surface hover:font-bold hover:text-navy transition-colors duration-150"
                      >
                        My Orders
                      </Link>
                      <div className="my-1 border-t border-border" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="block w-full px-3.5 py-2 text-left text-[12px] text-body hover:bg-surface hover:font-bold hover:text-navy transition-colors duration-150 cursor-pointer"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login-register"
                  aria-label="Login or Register"
                  className="nav-link-hover inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy transition-colors duration-150"
                >
                  <FontAwesomeIcon icon={faUser} className="h-4 w-4" />
                </Link>
              )}
            </div>
          </Container>

          {/* Mobile Search Bar */}
          <div className="w-full border-t border-border py-2.5 md:hidden bg-surface">
            <Container>
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="flex items-center h-10 rounded-[2px] border border-border bg-white overflow-hidden"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search product..."
                  aria-label="Search products"
                  className="w-full h-full bg-transparent px-3 text-[12px] text-navy placeholder:text-muted focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="h-full px-3 text-navy cursor-pointer"
                >
                  <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5" />
                </button>
              </form>
            </Container>
          </div>
        </header>

        {/* 3. Centered Sticky Menu Row & 3-Level Mega Menu */}
        <nav
          aria-label="Main navigation"
          className={`hidden lg:block livora-outer border-b border-border sticky top-0 z-40 transition-shadow duration-150 ${
            scrolled
              ? 'bg-white/95 shadow-[0_2px_10px_rgba(0,0,0,0.08)]'
              : 'bg-white'
          }`}
          onMouseLeave={() => setActiveMegaId(null)}
        >
          <Container className="relative">
            <div className="flex items-center justify-center gap-12">
              {scrolled && <Logo className="shrink-0 -translate-y-[3px]" />}
              <ul className="flex items-center justify-center gap-6">
              <li className="flex items-center" onMouseEnter={() => setActiveMegaId(null)}>
                <Link
                  href="/"
                  onFocus={() => setActiveMegaId(null)}
                  className={navLinkClass('/')}
                >
                  Home
                </Link>
              </li>

              {visibleNavCategories.map((category) => {
                const hasChildren = category.subCategories?.length > 0;
                const isOpen = activeMegaId === category._id;
                const isCatPath = pathname.startsWith(`/categories/${category.slug}`);

                return (
                  <li
                    key={category._id}
                    className="flex items-center"
                    onMouseEnter={() => setActiveMegaId(hasChildren ? category._id : null)}
                  >
                    <Link
                      href={`/categories/${category.slug}`}
                      onFocus={() => setActiveMegaId(hasChildren ? category._id : null)}
                      className={getNavItemClass(isOpen || isCatPath)}
                    >
                      <span>{category.name}</span>
                      {hasChildren && (
                        <FontAwesomeIcon
                          icon={faChevronDown}
                          className={`h-2.5 w-2.5 transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}

              {categoryTree.length > 5 && (
                <li className="flex items-center" onMouseEnter={() => setActiveMegaId('all-categories')}>
                  <Link
                    href="/categories"
                    onFocus={() => setActiveMegaId('all-categories')}
                    className={getNavItemClass(activeMegaId === 'all-categories')}
                  >
                    <span>Categories</span>
                    <FontAwesomeIcon icon={faChevronDown} className="h-2.5 w-2.5" />
                  </Link>
                </li>
              )}

              <li className="flex items-center" onMouseEnter={() => setActiveMegaId(null)}>
                <Link
                  href="/about-us"
                  onFocus={() => setActiveMegaId(null)}
                  className={navLinkClass('/about-us')}
                >
                  About Us
                </Link>
              </li>
              <li className="flex items-center" onMouseEnter={() => setActiveMegaId(null)}>
                <Link
                  href="/frequently-questions"
                  onFocus={() => setActiveMegaId(null)}
                  className={navLinkClass('/frequently-questions')}
                >
                  FAQ
                </Link>
              </li>
              <li className="flex items-center" onMouseEnter={() => setActiveMegaId(null)}>
                <Link
                  href="/contact-us"
                  onFocus={() => setActiveMegaId(null)}
                  className={navLinkClass('/contact-us')}
                >
                  Contact Us
                </Link>
              </li>
            </ul>
            </div>

            {/* Mega Menu Dropdown */}
            {activeMegaId && (
              <div className="absolute left-4 right-4 md:left-3 md:right-3 top-full z-40 rounded-b-[2px] border border-t-0 border-border bg-white p-6 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
                {activeMegaId === 'all-categories' ? (
                  <div className="grid grid-cols-4 gap-6 max-h-[65vh] overflow-y-auto">
                    {categoryTree.map((cat) => (
                      <div key={cat._id} className="space-y-2">
                        <Link
                          href={`/categories/${cat.slug}`}
                          onClick={() => setActiveMegaId(null)}
                          className="block font-serif text-[14px] font-bold text-navy hover:underline border-b border-border pb-1.5"
                        >
                          {cat.name}
                        </Link>
                        <ul className="space-y-1.5">
                          {cat.subCategories?.map((sub) => (
                            <li key={sub._id}>
                              <Link
                                href={`/categories/${cat.slug}/${sub.slug}`}
                                onClick={() => setActiveMegaId(null)}
                                className="nav-link-hover inline-block text-[12px] font-medium text-navy hover:font-bold hover:underline"
                              >
                                {sub.name}
                              </Link>
                              {sub.subSubCategories?.length > 0 && (
                                <ul className="mt-1 pl-3 space-y-1 border-l border-border">
                                  {sub.subSubCategories.map((subSub) => (
                                    <li key={subSub._id}>
                                      <Link
                                        href={`/categories/${cat.slug}/${sub.slug}/${subSub.slug}`}
                                        onClick={() => setActiveMegaId(null)}
                                        className="nav-link-hover inline-block text-[12px] text-body hover:font-bold hover:text-navy"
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
                        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                          <h3 className="font-serif text-[16px] font-bold text-navy">
                            {activeCategory.name}
                          </h3>
                          <Link
                            href={`/categories/${activeCategory.slug}`}
                            onClick={() => setActiveMegaId(null)}
                            className="nav-link-hover inline-block text-[12px] font-medium text-navy hover:font-bold hover:underline"
                          >
                            View all
                          </Link>
                        </div>

                        <div className="grid grid-cols-4 gap-6 max-h-[60vh] overflow-y-auto">
                          {activeCategory.subCategories.map((sub) => (
                            <div key={sub._id} className="space-y-2">
                              <Link
                                href={`/categories/${activeCategory.slug}/${sub.slug}`}
                                onClick={() => setActiveMegaId(null)}
                                className="block font-serif text-[14px] font-bold text-navy hover:underline"
                              >
                                {sub.name}
                              </Link>
                              {sub.subSubCategories?.length > 0 ? (
                                <ul className="space-y-1">
                                  {sub.subSubCategories.map((subSub) => (
                                    <li key={subSub._id}>
                                      <Link
                                        href={`/categories/${activeCategory.slug}/${sub.slug}/${subSub.slug}`}
                                        onClick={() => setActiveMegaId(null)}
                                        className="nav-link-hover inline-block text-[12px] text-body hover:font-bold hover:text-navy transition-colors duration-150 py-0.5"
                                      >
                                        {subSub.name}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-[12px] text-muted">
                                  View {sub.name}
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
          </Container>
        </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-navy/40"
            onClick={() => setMobileOpen(false)}
          />

          <aside
            ref={mobileDrawerRef}
            tabIndex={-1}
            className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white border-r border-border focus:outline-none"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center h-10 rounded-[2px] border border-border bg-white overflow-hidden"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search product..."
                  aria-label="Search products"
                  className="w-full h-full bg-transparent px-3 text-[12px] text-navy placeholder:text-muted focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="h-full px-3 text-navy cursor-pointer"
                >
                  <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5" />
                </button>
              </form>

              <nav aria-label="Mobile menu" className="divide-y divide-border">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:font-bold"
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
                          className="py-2.5 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:font-bold flex-1"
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
                            className="h-10 w-10 flex items-center justify-center text-body hover:text-navy cursor-pointer"
                          >
                            <FontAwesomeIcon
                              icon={faChevronDown}
                              className={`h-3 w-3 transition-transform duration-150 ${
                                isCatExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {hasSubs && isCatExpanded && (
                        <div className="mb-2 ml-3 border-l border-border pl-3 space-y-1">
                          {cat.subCategories.map((sub) => {
                            const hasSubSubs = sub.subSubCategories?.length > 0;
                            const isSubExpanded = expandedSubId === sub._id;

                            return (
                              <div key={sub._id}>
                                <div className="flex items-center justify-between">
                                  <Link
                                    href={`/categories/${cat.slug}/${sub.slug}`}
                                    onClick={() => setMobileOpen(false)}
                                    className="py-1.5 text-[12px] font-medium text-navy hover:font-bold flex-1"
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
                                      className="p-2 text-body hover:text-navy cursor-pointer"
                                    >
                                      <FontAwesomeIcon
                                        icon={faChevronDown}
                                        className={`h-2.5 w-2.5 transition-transform duration-150 ${
                                          isSubExpanded ? 'rotate-180' : ''
                                        }`}
                                      />
                                    </button>
                                  )}
                                </div>

                                {hasSubSubs && isSubExpanded && (
                                  <ul className="mb-1.5 ml-2.5 border-l border-border pl-2.5 space-y-1">
                                    {sub.subSubCategories.map((subSub) => (
                                      <li key={subSub._id}>
                                        <Link
                                          href={`/categories/${cat.slug}/${sub.slug}/${subSub.slug}`}
                                          onClick={() => setMobileOpen(false)}
                                          className="block py-1 text-[12px] text-body hover:font-bold hover:text-navy"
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
                  className="block py-3 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:font-bold"
                >
                  All Products
                </Link>
                <Link
                  href="/about-us"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:font-bold"
                >
                  About Us
                </Link>
                <Link
                  href="/frequently-questions"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:font-bold"
                >
                  FAQ
                </Link>
                <Link
                  href="/contact-us"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:font-bold"
                >
                  Contact Us
                </Link>
              </nav>
            </div>

            <div className="border-t border-border bg-surface p-4 space-y-3 text-[12px]">
              {isAuthenticated && (
                <Link
                  href="/my-dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 pb-2.5 border-b border-border"
                >
                  {hasAvatar ? (
                    <img
                      src={imageUrl(authBaseUrl, user.avatar)}
                      alt={user?.name || 'User avatar'}
                      onError={() => setAvatarError(true)}
                      className="h-8 w-8 rounded-full object-cover border border-border shrink-0"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-[12px] font-bold text-white shrink-0">
                      {userInitials}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-[12px] font-bold text-navy truncate">{user?.name}</p>
                    <p className="text-[11px] text-muted truncate">{user?.email}</p>
                  </div>
                </Link>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <Link
                    href="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="font-medium text-navy hover:font-bold hover:underline"
                  >
                    Wishlist ({wishlistCount})
                  </Link>
                  <Link
                    href="/cart"
                    onClick={() => setMobileOpen(false)}
                    className="font-medium text-navy hover:font-bold hover:underline"
                  >
                    Cart ({cartCount})
                  </Link>
                  <Link
                    href="/orders"
                    onClick={() => setMobileOpen(false)}
                    className="font-medium text-navy hover:font-bold hover:underline"
                  >
                    Orders
                  </Link>
                </div>
                {isAuthenticated ? (
                  <div className="flex items-center gap-3">
                    <Link
                      href="/my-dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="font-medium text-navy hover:font-bold hover:underline"
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="text-body hover:font-bold hover:text-navy cursor-pointer"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login-register"
                    onClick={() => setMobileOpen(false)}
                    className="font-medium text-navy hover:font-bold hover:underline"
                  >
                    Login / Register
                  </Link>
                )}
              </div>
              <p className="text-muted">
                {siteConfig.phone} / {siteConfig.email}
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
