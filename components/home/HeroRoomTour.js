'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { formatPrice, getProductPricing } from '@/lib/format';

const HOTSPOTS = [
  {
    id: 'lamp',
    fallbackTitle: 'Brass Floor Lamp',
    x: '31%',
    y: '26%',
    align: 'right',
  },
  {
    id: 'chair',
    fallbackTitle: 'Lounge Armchair',
    x: '50%',
    y: '63%',
    align: 'right',
  },
  {
    id: 'table',
    fallbackTitle: 'Side Table',
    x: '69%',
    y: '61%',
    align: 'left',
  },
];

export default function HeroRoomTour({ products = [] }) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const [activeDot, setActiveDot] = useState('chair');

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);

  return (
    <section
      ref={sectionRef}
      aria-label="Living room tour"
      className="relative livora-outer overflow-hidden border-b border-[#D8CEBE] bg-[#FAF6EE]"
    >
      <div className="relative h-[460px] sm:h-[540px] lg:h-[620px] w-full overflow-hidden">
        {/* Room Photograph with light scroll parallax */}
        <motion.img
          src="/images/home/hero-living.jpg"
          alt="Sunlit living room with armchair, floor lamp, and side table"
          style={prefersReducedMotion ? undefined : { y: imageY, scale: 1.06 }}
          className="h-full w-full object-cover object-center"
        />

        {/* 3 Interactive "+" Furniture Hotspots */}
        {HOTSPOTS.map((spot, idx) => {
          const matchedProduct = products[idx] || null;
          const isOpen = activeDot === spot.id;
          const title = matchedProduct?.name || spot.fallbackTitle;
          const href = matchedProduct?.slug
            ? `/product-details/${matchedProduct.slug}`
            : '/products';
          const pricing = matchedProduct
            ? getProductPricing(matchedProduct)
            : null;

          return (
            <div
              key={spot.id}
              style={{ left: spot.x, top: spot.y }}
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
            >
              <button
                type="button"
                onClick={() => setActiveDot(isOpen ? null : spot.id)}
                aria-expanded={isOpen}
                aria-label={`Inspect ${title}`}
                className={`flex h-8 w-8 items-center justify-center rounded-full border text-[16px] font-medium leading-none transition-transform duration-200 cursor-pointer ${
                  isOpen
                    ? 'border-[#FAF6EE] bg-[#0A2947] text-[#FAF6EE] rotate-45 scale-110'
                    : 'border-[#0A2947] bg-[#FAF6EE] text-[#0A2947] hover:scale-110'
                }`}
              >
                +
              </button>

              {isOpen && (
                <div
                  className={`absolute top-10 w-52 border border-[#0A2947] bg-[#FAF6EE] p-3.5 text-left shadow-[0_8px_24px_rgba(10,41,71,0.16)] ${
                    spot.align === 'left'
                      ? 'right-0 sm:left-0 sm:right-auto'
                      : 'left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0'
                  }`}
                >
                  <p className="font-serif text-[14px] font-bold text-[#0A2947] leading-snug">
                    {title}
                  </p>
                  {pricing && pricing.displayPrice > 0 && (
                    <p className="mt-0.5 text-[12px] font-bold text-[#8C6239] tabular-nums">
                      {formatPrice(pricing.displayPrice)}
                    </p>
                  )}
                  <Link
                    href={href}
                    className="mt-2 inline-block border-b border-[#0A2947] pb-0.5 text-[11px] font-bold uppercase tracking-[0.8px] text-[#0A2947] hover:opacity-75"
                  >
                    {matchedProduct ? 'View piece' : 'Browse catalogue'} &rarr;
                  </Link>
                </div>
              )}
            </div>
          );
        })}

        {/* Short Headline at Bottom Left */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4 sm:p-8 lg:p-10">
          <div className="pointer-events-auto max-w-sm border-t-2 border-[#0A2947] bg-[#FAF6EE] px-5 py-4 sm:px-6 sm:py-5 text-left">
            <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#8C6239]">
              Room by Room
            </p>
            <h1 className="mt-1.5 font-serif text-[26px] sm:text-[34px] font-bold leading-[1.1] text-[#0A2947]">
              A walk through a home.
            </h1>
            <p className="mt-2 text-[12px] sm:text-[13px] text-[#555555] leading-[1.5]">
              Tap any + marker to inspect a piece, or scroll to tour the rooms.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
