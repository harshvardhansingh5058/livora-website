'use client';

import { useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import Container from '@/components/ui/Container';

const ROOMS = [
  {
    number: '01',
    name: 'Living',
    note: 'Low-slung sofas, lounge chairs, and coffee tables.',
    image: '/images/home/room-living.jpg',
    keywords: ['living', 'sofa', 'chair', 'lounge'],
  },
  {
    number: '02',
    name: 'Bedroom',
    note: 'Solid timber bed frames and quiet bedside tables.',
    image: '/images/home/room-bedroom.jpg',
    keywords: ['bed', 'bedroom', 'wardrobe'],
  },
  {
    number: '03',
    name: 'Dining',
    note: 'Long grain tables and chairs built for daily meals.',
    image: '/images/home/room-dining.jpg',
    keywords: ['dining', 'table', 'bench'],
  },
  {
    number: '04',
    name: 'Study',
    note: 'Writing desks and shelving proportioned for focus.',
    image: '/images/home/room-study.jpg',
    keywords: ['study', 'desk', 'office', 'shelf'],
  },
];

function RoomCard({ room, href }) {
  return (
    <Link
      href={href}
      className="group block w-full lg:w-[54vw] xl:w-[46vw] shrink-0 text-left"
    >
      <div className="aspect-[16/10] w-full overflow-hidden border border-[#D8CEBE] bg-white">
        <img
          src={room.image}
          alt={`${room.name} room furniture`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-[#D8CEBE] pb-4">
        <div className="flex items-baseline gap-4 min-w-0">
          <span className="font-serif text-[32px] sm:text-[40px] font-bold leading-none text-[#8C6239] tabular-nums">
            {room.number}
          </span>
          <div className="min-w-0">
            <h3 className="font-serif text-[24px] sm:text-[28px] font-bold text-[#0A2947] leading-tight">
              {room.name}
            </h3>
            <p className="mt-1 text-[13px] text-[#555555] truncate">
              {room.note}
            </p>
          </div>
        </div>

        <span className="shrink-0 text-[12px] font-bold uppercase tracking-[0.8px] text-[#0A2947] transition-transform duration-200 group-hover:translate-x-1">
          Explore &rarr;
        </span>
      </div>
    </Link>
  );
}

export default function RoomsWalkthrough({ categories = [] }) {
  const prefersReducedMotion = useReducedMotion();
  const trackWrapperRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: trackWrapperRef,
    offset: ['start start', 'end end'],
  });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-58%']);

  const roomLinks = useMemo(() => {
    return ROOMS.map((room) => {
      const match = categories.find((cat) => {
        const hay = `${cat?.name || ''} ${cat?.slug || ''}`.toLowerCase();
        return room.keywords.some((kw) => hay.includes(kw));
      });
      return match?.slug ? `/categories/${match.slug}` : '/products';
    });
  }, [categories]);

  return (
    <section
      aria-label="Rooms tour"
      className="livora-outer border-b border-[#D8CEBE] bg-[#FAF6EE]"
    >
      {/* Mobile & Tablet: Clean Vertical Stack */}
      <div className="lg:hidden py-12">
        <Container className="space-y-8">
          <div className="border-b border-[#D8CEBE] pb-4 text-left space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
              Four Rooms
            </p>
            <h2 className="font-serif text-[28px] font-bold text-[#0A2947] leading-[1.15]">
              Walk Through the House
            </h2>
          </div>

          <div className="space-y-10">
            {ROOMS.map((room, idx) => (
              <RoomCard key={room.number} room={room} href={roomLinks[idx]} />
            ))}
          </div>
        </Container>
      </div>

      {/* Desktop: Scroll-Driven Horizontal Slide */}
      <div
        ref={trackWrapperRef}
        className={`hidden lg:block relative ${
          prefersReducedMotion ? 'py-16' : 'h-[250vh]'
        }`}
      >
        <div
          className={
            prefersReducedMotion
              ? 'overflow-x-auto px-8'
              : 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden'
          }
        >
          <Container className="mb-8 flex items-end justify-between border-b border-[#D8CEBE] pb-4 text-left">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
                Four Rooms
              </p>
              <h2 className="font-serif text-[32px] font-bold text-[#0A2947] leading-[1.15]">
                Walk Through the House
              </h2>
            </div>
            <p className="text-[12px] uppercase tracking-[1px] text-[#8C6239]">
              Scroll to move room to room &rarr;
            </p>
          </Container>

          <div className="pl-[max(1rem,calc((100vw-1020px)/2+12px))]">
            <motion.div
              style={prefersReducedMotion ? undefined : { x }}
              className="flex gap-10 pr-16 will-change-transform"
            >
              {ROOMS.map((room, idx) => (
                <RoomCard key={room.number} room={room} href={roomLinks[idx]} />
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
