'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTruckFast,
  faRotateLeft,
  faHeadset,
  faShieldHalved,
  faAward,
  faCouch,
} from '@fortawesome/free-solid-svg-icons';
import { imageUrl } from '@/lib/image';
import Container from '@/components/ui/Container';

const FALLBACK_ICONS = [
  faTruckFast,
  faRotateLeft,
  faHeadset,
  faShieldHalved,
  faAward,
  faCouch,
];

function FeatureItem({ item, baseUrl, index }) {
  const [imgFailed, setImgFailed] = useState(false);
  const hasImage = Boolean(item.image) && !imgFailed;
  const fallbackIcon = FALLBACK_ICONS[index % FALLBACK_ICONS.length];

  return (
    <div className="flex flex-col items-center text-center px-2">
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-navy bg-white text-navy overflow-hidden">
        {hasImage ? (
          <img
            src={imageUrl(baseUrl, item.image)}
            alt={item.heading || 'Store feature'}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-8 w-8 object-contain"
          />
        ) : (
          <FontAwesomeIcon icon={fallbackIcon} className="h-6 w-6 text-navy" />
        )}
      </div>

      <h3 className="mt-4 font-serif text-[16px] font-bold text-navy leading-[1.2]">
        {item.heading}
      </h3>

      {item.description && (
        <p className="mt-2 max-w-[280px] text-[13px] text-body leading-[1.5]">
          {item.description}
        </p>
      )}
    </div>
  );
}

export default function WhyChooseUsSection({ items = [], baseUrl = '' }) {
  if (!items || items.length === 0) return null;

  return (
    <section
      aria-label="Why choose Livora"
      className="livora-outer border-y border-border bg-surface py-10 md:py-16"
    >
      <Container>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {items.slice(0, 6).map((item, idx) => (
            <FeatureItem
              key={item._id || idx}
              item={item}
              baseUrl={baseUrl}
              index={idx}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
