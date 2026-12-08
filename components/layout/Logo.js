import Link from 'next/link';

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Livora';

/**
 * Serif wordmark logo.
 * To swap for an image logo later, replace the <span> below with an <img> or <Image>.
 */
export default function Logo({ className = '', inverted = false }) {
  return (
    <Link
      href="/"
      aria-label={`${SITE_NAME} Home`}
      className={`inline-flex items-baseline gap-1 select-none group ${className}`}
    >
      <span
        className={`font-serif text-3xl sm:text-[32px] font-bold tracking-tight transition-colors ${
          inverted ? 'text-white' : 'text-navy group-hover:text-brown'
        }`}
      >
        {SITE_NAME}
      </span>
      <span className="h-1.5 w-1.5 rounded-full bg-brown inline-block" aria-hidden="true" />
    </Link>
  );
}
