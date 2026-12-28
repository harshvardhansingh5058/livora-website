'use client';

import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faChevronDown, faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';

function FilterSection({ title, defaultOpen = true, activeCount = 0, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-border py-4 first:pt-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left cursor-pointer group"
      >
        <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[1px] text-navy">
          <span>{title}</span>
          {activeCount > 0 && (
            <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-navy px-1 text-[10px] font-bold leading-none text-white">
              {activeCount}
            </span>
          )}
        </span>
        <FontAwesomeIcon
          icon={open ? faMinus : faPlus}
          className="h-2.5 w-2.5 text-muted group-hover:text-navy transition-colors duration-150"
        />
      </button>

      {open && <div className="pt-3.5">{children}</div>}
    </div>
  );
}

export default function FilterSidebar({
  filters,
  lockedScope = null,
  categoryTree = [],
  brands = [],
  materials = [],
  colours = [],
  hasActiveFilters = false,
  onUpdateFilters,
  onClearAll,
}) {
  const hideCategories = Boolean(
    lockedScope?.category_slug ||
      lockedScope?.sub_category_slug ||
      lockedScope?.sub_sub_category_slug
  );
  const hideBrands = Boolean(lockedScope?.brand_slug);

  const [minPriceInput, setMinPriceInput] = useState(filters.min_price || '');
  const [maxPriceInput, setMaxPriceInput] = useState(filters.max_price || '');

  const [expandedCatSlug, setExpandedCatSlug] = useState(filters.category_slug || null);
  const [expandedSubSlug, setExpandedSubSlug] = useState(filters.sub_category_slug || null);

  useEffect(() => {
    setMinPriceInput(filters.min_price || '');
    setMaxPriceInput(filters.max_price || '');
  }, [filters.min_price, filters.max_price]);

  useEffect(() => {
    if (filters.category_slug) setExpandedCatSlug(filters.category_slug);
    if (filters.sub_category_slug) setExpandedSubSlug(filters.sub_category_slug);
  }, [filters.category_slug, filters.sub_category_slug]);

  const handlePriceSubmit = (e) => {
    e.preventDefault();
    onUpdateFilters({
      min_price: minPriceInput.trim(),
      max_price: maxPriceInput.trim(),
    });
  };

  const handleSelectCategory = (catSlug) => {
    const isSame =
      filters.category_slug === catSlug &&
      !filters.sub_category_slug &&
      !filters.sub_sub_category_slug;
    if (isSame) {
      onUpdateFilters({
        category_slug: '',
        sub_category_slug: '',
        sub_sub_category_slug: '',
      });
    } else {
      setExpandedCatSlug(catSlug);
      onUpdateFilters({
        category_slug: catSlug,
        sub_category_slug: '',
        sub_sub_category_slug: '',
      });
    }
  };

  const handleSelectSubCategory = (catSlug, subSlug) => {
    const isSame =
      filters.sub_category_slug === subSlug && !filters.sub_sub_category_slug;
    if (isSame) {
      onUpdateFilters({
        category_slug: catSlug,
        sub_category_slug: '',
        sub_sub_category_slug: '',
      });
    } else {
      setExpandedCatSlug(catSlug);
      setExpandedSubSlug(subSlug);
      onUpdateFilters({
        category_slug: catSlug,
        sub_category_slug: subSlug,
        sub_sub_category_slug: '',
      });
    }
  };

  const handleSelectSubSubCategory = (catSlug, subSlug, subSubSlug) => {
    const isSame = filters.sub_sub_category_slug === subSubSlug;
    onUpdateFilters({
      category_slug: catSlug,
      sub_category_slug: subSlug,
      sub_sub_category_slug: isSame ? '' : subSubSlug,
    });
  };

  const toggleSingleFilter = (key, value) => {
    const nextValue = filters[key] === value ? '' : value;
    onUpdateFilters({ [key]: nextValue });
  };

  const priceActiveCount =
    (filters.min_price ? 1 : 0) + (filters.max_price ? 1 : 0);

  return (
    <div className="text-left">
      <div className="flex items-center justify-between border-b-2 border-navy pb-3 mb-4">
        <h2 className="font-serif text-[16px] font-bold text-navy">Filters</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-[12px] font-medium text-navy underline-offset-4 hover:underline cursor-pointer"
          >
            Reset all
          </button>
        )}
      </div>

      {/* Categories Tree */}
      {!hideCategories && categoryTree.length > 0 && (
        <FilterSection
          title="Categories"
          defaultOpen
          activeCount={filters.category_slug ? 1 : 0}
        >
          <ul className="space-y-1 text-[13px]">
            {categoryTree.map((cat) => {
              const hasSubs = cat.subCategories?.length > 0;
              const isCatActive = filters.category_slug === cat.slug;
              const isCatExpanded = expandedCatSlug === cat.slug || isCatActive;

              return (
                <li key={cat._id}>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => handleSelectCategory(cat.slug)}
                      className={`flex-1 py-1 text-left transition-colors duration-150 cursor-pointer ${
                        isCatActive
                          ? 'font-bold text-navy'
                          : 'text-body hover:text-navy'
                      }`}
                    >
                      {cat.name}
                    </button>
                    {hasSubs && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCatSlug(isCatExpanded ? null : cat.slug)
                        }
                        aria-label={`Expand ${cat.name}`}
                        className="p-1.5 text-muted hover:text-navy cursor-pointer"
                      >
                        <FontAwesomeIcon
                          icon={faChevronDown}
                          className={`h-2.5 w-2.5 transition-transform duration-150 ${
                            isCatExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {hasSubs && isCatExpanded && (
                    <ul className="mt-1 ml-3 border-l border-border pl-3 space-y-1">
                      {cat.subCategories.map((sub) => {
                        const hasSubSubs = sub.subSubCategories?.length > 0;
                        const isSubActive = filters.sub_category_slug === sub.slug;
                        const isSubExpanded =
                          expandedSubSlug === sub.slug || isSubActive;

                        return (
                          <li key={sub._id}>
                            <div className="flex items-center justify-between gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectSubCategory(cat.slug, sub.slug)
                                }
                                className={`flex-1 py-1 text-left text-[13px] transition-colors duration-150 cursor-pointer ${
                                  isSubActive
                                    ? 'font-bold text-navy'
                                    : 'text-body hover:text-navy'
                                }`}
                              >
                                {sub.name}
                              </button>
                              {hasSubSubs && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedSubSlug(isSubExpanded ? null : sub.slug)
                                  }
                                  aria-label={`Expand ${sub.name}`}
                                  className="p-1 text-muted hover:text-navy cursor-pointer"
                                >
                                  <FontAwesomeIcon
                                    icon={faChevronDown}
                                    className={`h-2 w-2 transition-transform duration-150 ${
                                      isSubExpanded ? 'rotate-180' : ''
                                    }`}
                                  />
                                </button>
                              )}
                            </div>

                            {hasSubSubs && isSubExpanded && (
                              <ul className="mt-1 ml-2.5 border-l border-border pl-2.5 space-y-1">
                                {sub.subSubCategories.map((subSub) => {
                                  const isSubSubActive =
                                    filters.sub_sub_category_slug === subSub.slug;
                                  return (
                                    <li key={subSub._id}>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleSelectSubSubCategory(
                                            cat.slug,
                                            sub.slug,
                                            subSub.slug
                                          )
                                        }
                                        className={`block py-0.5 text-left text-[12px] transition-colors duration-150 cursor-pointer ${
                                          isSubSubActive
                                            ? 'font-bold text-navy'
                                            : 'text-body hover:text-navy'
                                        }`}
                                      >
                                        {subSub.name}
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </FilterSection>
      )}

      {/* Price Range */}
      <FilterSection
        title="Price (Rs.)"
        defaultOpen
        activeCount={priceActiveCount > 0 ? 1 : 0}
      >
        <form onSubmit={handlePriceSubmit} className="space-y-2.5">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <div>
              <label htmlFor="min-price" className="sr-only">
                Minimum price
              </label>
              <input
                id="min-price"
                type="number"
                min="0"
                inputMode="numeric"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                placeholder="Min"
                className="h-9 w-full border border-border bg-white px-2.5 text-[13px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
              />
            </div>
            <span className="text-[12px] text-muted">&ndash;</span>
            <div>
              <label htmlFor="max-price" className="sr-only">
                Maximum price
              </label>
              <input
                id="max-price"
                type="number"
                min="0"
                inputMode="numeric"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                placeholder="Max"
                className="h-9 w-full border border-border bg-white px-2.5 text-[13px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="h-9 w-full bg-navy px-4 text-[11px] font-medium uppercase tracking-[0.8px] text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer"
          >
            Apply
          </button>
        </form>
      </FilterSection>

      {/* Availability */}
      <FilterSection
        title="Availability"
        defaultOpen
        activeCount={filters.in_stock === 'true' ? 1 : 0}
      >
        <button
          type="button"
          onClick={() =>
            onUpdateFilters({
              in_stock: filters.in_stock === 'true' ? '' : 'true',
            })
          }
          aria-pressed={filters.in_stock === 'true'}
          className="group flex w-full items-center gap-2.5 py-0.5 text-left text-[13px] cursor-pointer"
        >
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors duration-150 ${
              filters.in_stock === 'true'
                ? 'border-navy bg-navy text-white'
                : 'border-border-tab bg-white group-hover:border-navy'
            }`}
          >
            {filters.in_stock === 'true' && (
              <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />
            )}
          </span>
          <span
            className={
              filters.in_stock === 'true'
                ? 'font-medium text-navy'
                : 'text-body group-hover:text-navy'
            }
          >
            In Stock Only
          </span>
        </button>
      </FilterSection>

      {/* Brands */}
      {!hideBrands && brands.length > 0 && (
        <FilterSection
          title="Brands"
          defaultOpen
          activeCount={filters.brand_slug ? 1 : 0}
        >
          <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {brands.map((brand) => {
              const selected = filters.brand_slug === brand.slug;
              return (
                <li key={brand._id}>
                  <button
                    type="button"
                    onClick={() => toggleSingleFilter('brand_slug', brand.slug)}
                    className="group flex w-full items-center gap-2.5 py-0.5 text-left text-[13px] cursor-pointer"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors duration-150 ${
                        selected
                          ? 'border-navy bg-navy text-white'
                          : 'border-border-tab bg-white group-hover:border-navy'
                      }`}
                    >
                      {selected && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                    </span>
                    <span
                      className={
                        selected
                          ? 'font-medium text-navy'
                          : 'text-body group-hover:text-navy'
                      }
                    >
                      {brand.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </FilterSection>
      )}

      {/* Materials */}
      {materials.length > 0 && (
        <FilterSection
          title="Materials"
          defaultOpen
          activeCount={filters.material ? 1 : 0}
        >
          <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {materials.map((mat) => {
              const value = mat.slug || mat.title || mat._id;
              const selected =
                filters.material === mat.slug ||
                filters.material === mat.title ||
                filters.material === mat._id;

              return (
                <li key={mat._id}>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateFilters({ material: selected ? '' : value })
                    }
                    className="group flex w-full items-center gap-2.5 py-0.5 text-left text-[13px] cursor-pointer"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors duration-150 ${
                        selected
                          ? 'border-navy bg-navy text-white'
                          : 'border-border-tab bg-white group-hover:border-navy'
                      }`}
                    >
                      {selected && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                    </span>
                    <span
                      className={
                        selected
                          ? 'font-medium text-navy'
                          : 'text-body group-hover:text-navy'
                      }
                    >
                      {mat.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </FilterSection>
      )}

      {/* Colours */}
      {colours.length > 0 && (
        <FilterSection
          title="Colours"
          defaultOpen
          activeCount={filters.colour ? 1 : 0}
        >
          <div className="flex flex-wrap gap-2">
            {colours.map((col) => {
              const value = col.slug || col.name || col._id;
              const selected =
                filters.colour === col.slug ||
                filters.colour === col.name ||
                filters.colour === col._id;

              return (
                <button
                  key={col._id}
                  type="button"
                  onClick={() =>
                    onUpdateFilters({ colour: selected ? '' : value })
                  }
                  title={col.name}
                  aria-label={`Filter by colour ${col.name}`}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[12px] transition-colors duration-150 cursor-pointer ${
                    selected
                      ? 'border-navy bg-navy text-white font-medium'
                      : 'border-border bg-white text-body hover:border-navy hover:text-navy'
                  }`}
                >
                  <span
                    className={`h-3 w-3 rounded-full shrink-0 border ${
                      selected ? 'border-white/70' : 'border-border-tab'
                    }`}
                    style={{ backgroundColor: col.code || '#0A2947' }}
                  />
                  <span>{col.name}</span>
                </button>
              );
            })}
          </div>
        </FilterSection>
      )}
    </div>
  );
}
