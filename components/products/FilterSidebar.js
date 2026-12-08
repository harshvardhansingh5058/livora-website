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

  // Track expanded categories/subcategories in sidebar tree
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
    const isSame = filters.category_slug === catSlug && !filters.sub_category_slug && !filters.sub_sub_category_slug;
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
    const isSame = filters.sub_category_slug === subSlug && !filters.sub_sub_category_slug;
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-sage pb-3">
        <h2 className="font-serif text-lg font-bold text-navy">Filters</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-brown hover:text-navy underline underline-offset-2 cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Categories Tree */}
      {!hideCategories && categoryTree.length > 0 && (
        <div className="space-y-2.5 border-b border-sage/70 pb-5">
          <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-navy">
            Categories
          </h3>
          <ul className="space-y-1.5 text-sm">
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
                      className={`flex-1 py-1 text-left transition-colors cursor-pointer ${
                        isCatActive && !filters.sub_category_slug
                          ? 'font-semibold text-brown'
                          : isCatActive
                            ? 'font-semibold text-navy'
                            : 'text-navy/80 hover:text-brown'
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
                        className="p-1 text-navy/55 hover:text-brown cursor-pointer"
                      >
                        <FontAwesomeIcon
                          icon={faChevronDown}
                          className={`h-2.5 w-2.5 transition-transform ${
                            isCatExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {hasSubs && isCatExpanded && (
                    <ul className="mt-1 ml-3 border-l border-sage pl-3 space-y-1">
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
                                className={`flex-1 py-0.5 text-left text-xs transition-colors cursor-pointer ${
                                  isSubActive && !filters.sub_sub_category_slug
                                    ? 'font-semibold text-brown'
                                    : isSubActive
                                      ? 'font-semibold text-navy'
                                      : 'text-navy/75 hover:text-brown'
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
                                  className="p-1 text-navy/50 hover:text-brown cursor-pointer"
                                >
                                  <FontAwesomeIcon
                                    icon={faChevronDown}
                                    className={`h-2 w-2 transition-transform ${
                                      isSubExpanded ? 'rotate-180' : ''
                                    }`}
                                  />
                                </button>
                              )}
                            </div>

                            {hasSubSubs && isSubExpanded && (
                              <ul className="mt-1 ml-2.5 border-l border-sage/70 pl-2.5 space-y-1">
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
                                        className={`block py-0.5 text-left text-xs transition-colors cursor-pointer ${
                                          isSubSubActive
                                            ? 'font-semibold text-brown'
                                            : 'text-navy/65 hover:text-brown'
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
        className="space-y-3 border-b border-sage/70 pb-5"
      >
        <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-navy">
          Price Range (Rs.)
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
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
              className="w-full rounded-lg border border-sage bg-cream-soft/40 px-3 py-1.5 text-sm text-navy placeholder:text-navy/45 focus:border-brown focus:bg-white focus:outline-none"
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
              className="w-full rounded-lg border border-sage bg-cream-soft/40 px-3 py-1.5 text-sm text-navy placeholder:text-navy/45 focus:border-brown focus:bg-white focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-lg border border-navy bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-navy hover:bg-navy hover:text-white transition-colors cursor-pointer"
        >
          Apply Price
        </button>
      </form>

      {/* Availability: In Stock Toggle */}
      <div className="border-b border-sage/70 pb-5">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="font-serif text-sm font-bold uppercase tracking-wider text-navy">
            In Stock Only
          </span>
          <span className="relative inline-flex items-center">
            <input
              type="checkbox"
              checked={filters.in_stock === 'true'}
              onChange={(e) =>
                onUpdateFilters({ in_stock: e.target.checked ? 'true' : '' })
              }
              className="peer sr-only"
            />
            <span className="h-5 w-9 rounded-full bg-sage transition-colors peer-checked:bg-brown" />
            <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
          </span>
        </label>
      </div>

      {/* Brands */}
      {!hideBrands && brands.length > 0 && (
        <div className="space-y-2.5 border-b border-sage/70 pb-5">
          <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-navy">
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
                    className="flex w-full items-center gap-2.5 py-1 text-left text-sm cursor-pointer group"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        selected
                          ? 'border-brown bg-brown text-white'
                          : 'border-sage bg-white group-hover:border-brown'
                      }`}
                    >
                      {selected && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                    </span>
                    <span
                      className={
                        selected
                          ? 'font-semibold text-brown'
                          : 'text-navy/80 group-hover:text-brown'
                      }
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
        <div className="space-y-2.5 border-b border-sage/70 pb-5">
          <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-navy">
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
                    className="flex w-full items-center gap-2.5 py-1 text-left text-sm cursor-pointer group"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        selected
                          ? 'border-brown bg-brown text-white'
                          : 'border-sage bg-white group-hover:border-brown'
                      }`}
                    >
                      {selected && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                    </span>
                    <span
                      className={
                        selected
                          ? 'font-semibold text-brown'
                          : 'text-navy/80 group-hover:text-brown'
                      }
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
        <div className="space-y-3">
          <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-navy">
            Colours
          </h3>
          <div className="flex flex-wrap gap-2.5">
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
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all cursor-pointer ${
                    selected
                      ? 'border-brown bg-brown/10 font-semibold text-brown ring-1 ring-brown'
                      : 'border-sage bg-white text-navy/80 hover:border-brown'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-navy/20 shrink-0"
                    style={{ backgroundColor: col.code || '#D3D3BE' }}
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
