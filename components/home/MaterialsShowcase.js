'use client';

import { useState } from 'react';
import Container from '@/components/ui/Container';

const SWATCHES = [
  {
    id: 'sheesham',
    category: 'Wood',
    name: 'Seasoned Sheesham',
    note: 'Dense Indian rosewood with warm chestnut grain and deep natural variation.',
    color: '#6B4423',
    image: '/images/home/material-sheesham.jpg',
  },
  {
    id: 'teak',
    category: 'Wood',
    name: 'Natural Teak',
    note: 'Golden-brown heartwood rich in natural oils for dining and outdoor-facing pieces.',
    color: '#A47148',
    image: '/images/home/material-teak.jpg',
  },
  {
    id: 'linen',
    category: 'Fabric',
    name: 'Oatmeal Linen',
    note: 'Breathable woven upholstery in unbleached cream tones for everyday seating.',
    color: '#E8D8BC',
    image: '/images/home/material-linen.jpg',
  },
  {
    id: 'wax',
    category: 'Finish',
    name: 'Hand-Rubbed Matte Wax',
    note: 'Low-sheen protective finish that keeps the wood tactile without plastic glare.',
    color: '#9CAF88',
    image: '/images/home/material-finish.jpg',
  },
];

export default function MaterialsShowcase() {
  const [activeId, setActiveId] = useState(SWATCHES[0].id);
  const activeSwatch =
    SWATCHES.find((s) => s.id === activeId) || SWATCHES[0];

  return (
    <section
      aria-label="Materials and finishes"
      className="livora-outer border-b border-[#D8CEBE] bg-[#FAF6EE] py-14 md:py-24"
    >
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-center">
          {/* Left Swatch Selector */}
          <div className="lg:col-span-5 text-left space-y-6">
            <div className="space-y-1.5 border-b border-[#D8CEBE] pb-4">
              <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
                Materials
              </p>
              <h2 className="font-serif text-[28px] md:text-[34px] font-bold text-[#0A2947] leading-[1.15]">
                Wood, Fabric &amp; Finish
              </h2>
            </div>

            <div className="divide-y divide-[#D8CEBE] border-b border-[#D8CEBE]">
              {SWATCHES.map((swatch) => {
                const isActive = swatch.id === activeSwatch.id;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onMouseEnter={() => setActiveId(swatch.id)}
                    onFocus={() => setActiveId(swatch.id)}
                    onClick={() => setActiveId(swatch.id)}
                    aria-pressed={isActive}
                    className="flex w-full items-start gap-4 py-4 text-left transition-colors duration-150 cursor-pointer"
                  >
                    <span
                      style={{ backgroundColor: swatch.color }}
                      className={`mt-1 h-7 w-7 shrink-0 rounded-full border transition-transform duration-200 ${
                        isActive
                          ? 'border-[#0A2947] ring-2 ring-[#0A2947] ring-offset-2 ring-offset-[#FAF6EE] scale-105'
                          : 'border-[#8C6239]/50'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`font-serif text-[18px] font-bold transition-colors ${
                            isActive ? 'text-[#0A2947]' : 'text-[#0A2947]/70'
                          }`}
                        >
                          {swatch.name}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-[1px] text-[#8C6239]">
                          {swatch.category}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[#555555] leading-[1.5]">
                        {swatch.note}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Large Material Photo */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#D8CEBE] bg-white">
              {SWATCHES.map((swatch) => {
                const isActive = swatch.id === activeSwatch.id;
                return (
                  <img
                    key={swatch.id}
                    src={swatch.image}
                    alt={`${swatch.name} furniture detail`}
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                      isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  />
                );
              })}

              <div className="absolute bottom-3 left-3 z-10 border border-[#0A2947] bg-[#FAF6EE] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[1px] text-[#0A2947]">
                {activeSwatch.category}: {activeSwatch.name}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
