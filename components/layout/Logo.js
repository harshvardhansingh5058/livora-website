import Link from 'next/link';

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Livora';

/**
 * Plain wordmark logo in Playfair Display bold.
 * To swap for an image logo later, replace the <span> below with an <img>.
 */
export default function Logo({ className = '' }) {
  return (
    <Link
      href="/"
      aria-label={`${SITE_NAME} Home`}
      className={`inline-flex items-center select-none transition-opacity duration-150 hover:opacity-80 ${className}`}
    >
      <span className="font-serif text-[22px] sm:text-[24px] font-bold tracking-tight leading-none text-navy">
        {SITE_NAME}
      </span>
    </Link>
  );
}
