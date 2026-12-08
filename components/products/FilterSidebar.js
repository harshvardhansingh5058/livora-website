'use client';

import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faChevronDown } from '@fortawesome/free-solid-svg-icons';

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

  return (
    <div className="space-y-6 text-left">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="font-serif text-[16px] font-bold text-navy">Filters</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="nav-link-hover inline-block text-[13px] font-medium text-navy hover:font-bold hover:underline cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Categories Tree */}
      {!hideCategories && categoryTree.length > 0 && (
        <div className="space-y-2.5 border-b border-border pb-5">
          <h3 className="font-serif text-[14px] font-bold text-navy">
            Categories
          </h3>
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
                      className={`nav-link-hover origin-left flex-1 py-1 text-left transition-colors duration-150 cursor-pointer ${
                        isCatActive
                          ? 'font-bold text-navy'
                          : 'text-body hover:font-bold hover:text-navy'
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
                        className="nav-link-hover p-1.5 text-muted hover:text-navy cursor-pointer"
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
                                className={`nav-link-hover origin-left flex-1 py-1 text-left text-[13px] transition-colors duration-150 cursor-pointer ${
                                  isSubActive
                                    ? 'font-bold text-navy'
                                    : 'text-body hover:font-bold hover:text-navy'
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
                                  className="nav-link-hover p-1 text-muted hover:text-navy cursor-pointer"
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
                                        className={`nav-link-hover origin-left block py-0.5 text-left text-[12px] transition-colors duration-150 cursor-pointer ${
                                          isSubSubActive
                                            ? 'font-bold text-navy'
                                            : 'text-body hover:font-bold hover:text-navy'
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
        </div>
      )}

      {/* Price Range */}
      <form
        onSubmit={handlePriceSubmit}
        className="space-y-3 border-b border-border pb-5"
      >
        <h3 className="font-serif text-[14px] font-bold text-navy">
          Price Range (Rs.)
        </h3>
        <div className="grid grid-cols-2 gap-2">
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
              className="h-10 w-full rounded-[2px] border border-border bg-white px-3 text-[13px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
            />
          </div>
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
              className="h-10 w-full rounded-[2px] border border-border bg-white px-3 text-[13px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="nav-link-hover h-10 w-full rounded-[2px] border border-navy bg-white px-4 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:font-bold hover:text-white transition-colors duration-150 cursor-pointer"
        >
          Apply Price
        </button>
      </form>

      {/* Availability */}
      <div className="space-y-2.5 border-b border-border pb-5">
        <h3 className="font-serif text-[14px] font-bold text-navy">
          Availability
        </h3>
        <button
          type="button"
          onClick={() =>
            onUpdateFilters({
              in_stock: filters.in_stock === 'true' ? '' : 'true',
            })
          }
          aria-pressed={filters.in_stock === 'true'}
          className="group flex w-full items-center gap-2.5 py-1 text-left text-[13px] cursor-pointer"
        >
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-colors duration-150 ${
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
            className={`nav-link-hover origin-left transition-colors duration-150 ${
              filters.in_stock === 'true'
                ? 'font-bold text-navy'
                : 'text-body group-hover:font-bold group-hover:text-navy'
            }`}
          >
            In Stock Only
          </span>
        </button>
      </div>

      {/* Brands */}
      {!hideBrands && brands.length > 0 && (
        <div className="space-y-2.5 border-b border-border pb-5">
          <h3 className="font-serif text-[14px] font-bold text-navy">
            Brands
          </h3>
          <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {brands.map((brand) => {
              const selected = filters.brand_slug === brand.slug;
              return (
                <li key={brand._id}>
                  <button
                    type="button"
                    onClick={() => toggleSingleFilter('brand_slug', brand.slug)}
                    className="group flex w-full items-center gap-2.5 py-1 text-left text-[13px] cursor-pointer"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-colors duration-150 ${
                        selected
                          ? 'border-navy bg-navy text-white'
                          : 'border-border-tab bg-white group-hover:border-navy'
                      }`}
                    >
                      {selected && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                    </span>
                    <span
                      className={`nav-link-hover origin-left transition-colors duration-150 ${
                        selected
                          ? 'font-bold text-navy'
                          : 'text-body group-hover:font-bold group-hover:text-navy'
                      }`}
                    >
                      {brand.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Materials */}
      {materials.length > 0 && (
        <div className="space-y-2.5 border-b border-border pb-5">
          <h3 className="font-serif text-[14px] font-bold text-navy">
            Materials
          </h3>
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
                    className="group flex w-full items-center gap-2.5 py-1 text-left text-[13px] cursor-pointer"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-colors duration-150 ${
                        selected
                          ? 'border-navy bg-navy text-white'
                          : 'border-border-tab bg-white group-hover:border-navy'
                      }`}
                    >
                      {selected && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                    </span>
                    <span
                      className={`nav-link-hover origin-left transition-colors duration-150 ${
                        selected
                          ? 'font-bold text-navy'
                          : 'text-body group-hover:font-bold group-hover:text-navy'
                      }`}
                    >
                      {mat.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Colours */}
      {colours.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="font-serif text-[14px] font-bold text-navy">
            Colours
          </h3>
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
                  className={`nav-link-hover inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-[12px] transition-colors duration-150 cursor-pointer ${
                    selected
                      ? 'border-navy bg-surface font-bold text-navy'
                      : 'border-border bg-white text-body hover:border-navy hover:font-bold hover:text-navy'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-border-tab shrink-0"
                    style={{ backgroundColor: col.code || '#0A2947' }}
                  />
                  <span>{col.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
