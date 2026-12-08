'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAward,
  faCouch,
  faHeadset,
  faLeaf,
  faShieldHalved,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons';
import { imageUrl } from '@/lib/image';

const FALLBACK_ICONS = [
  faAward,
  faTruckFast,
  faShieldHalved,
  faCouch,
  faLeaf,
  faHeadset,
];

function FeatureItem({ item, index, baseUrl }) {
  const [imgFailed, setImgFailed] = useState(false);
  const hasImage = Boolean(item.image) && !imgFailed;
  const fallbackIcon = FALLBACK_ICONS[index % FALLBACK_ICONS.length];

  return (
    <div className="flex items-start gap-4 rounded-xl border border-sage/70 bg-cream-soft/60 p-5 transition-colors hover:border-brown/60 hover:bg-white">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-cream text-brown border border-sage/60">
        {hasImage ? (
          <img
            src={imageUrl(baseUrl, item.image)}
            alt={item.heading || 'Feature icon'}
            onError={() => setImgFailed(true)}
            className="h-8 w-8 object-contain"
          />
        ) : (
          <FontAwesomeIcon icon={fallbackIcon} className="h-5 w-5" />
        )}
      </div>
      <div className="min-w-0">
        <h3 className="font-serif text-lg font-bold text-navy leading-snug">
          {item.heading}
        </h3>
        {item.description && (
          <p className="mt-1 text-sm text-navy/75 leading-relaxed">
            {item.description}
          </p>
        )}
      </div>
    </div>
  );
}

export default function WhyChooseUsSection({ items = [], baseUrl = '' }) {
  if (!items || items.length === 0) return null;

  return (
    <section aria-label="Why choose Livora" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-sage bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="text-center space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
            The Livora Promise
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Why Choose Us
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <FeatureItem
              key={item._id || idx}
              item={item}
              index={idx}
              baseUrl={baseUrl}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
