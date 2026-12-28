import Link from 'next/link';

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Livora';

/**
 * Brand logo combining the minimal armchair SVG mark with the Playfair Display wordmark.
 * Use variant="light" on dark backgrounds (e.g. navy); defaults to navy for light backgrounds.
 */
export default function Logo({
  variant = 'dark',
  size = 'default',
  className = '',
}) {
  const isLight = variant === 'light';
  const primary = isLight ? '#FFFFFF' : '#0A2947';
  const accent = '#E8D8BC';
  const textColor = isLight ? 'text-white' : 'text-navy';

  const iconSize =
    size === 'sm'
      ? 'h-[22px] w-[22px]'
      : 'h-[26px] w-[26px] sm:h-[30px] sm:w-[30px]';
  const textSize =
    size === 'sm'
      ? 'text-[18px]'
      : 'text-[22px] sm:text-[24px]';
  const gapClass = size === 'sm' ? 'gap-1.5' : 'gap-2';

  return (
    <Link
      href="/"
      aria-label={SITE_NAME}
      className={`inline-flex items-center ${gapClass} select-none transition-opacity duration-150 hover:opacity-80 ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className={`${iconSize} shrink-0`}
      >
        <path
          d="M14.5 34L12 41.5M33.5 34L36 41.5"
          stroke={primary}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M11 22V15C11 10.582 14.582 7 19 7H29C33.418 7 37 10.582 37 15V22H11Z"
          fill={primary}
        />
        <path
          d="M15.5 21V15.5C15.5 13.015 17.515 11 20 11H28C30.485 11 32.5 13.015 32.5 15.5V21H15.5Z"
          fill={accent}
        />
        <path
          d="M6.5 21.5C6.5 19.843 7.843 18.5 9.5 18.5C11.157 18.5 12.5 19.843 12.5 21.5V29.2H35.5V21.5C35.5 19.843 36.843 18.5 38.5 18.5C40.157 18.5 41.5 19.843 41.5 21.5V31.5C41.5 33.433 39.933 35 38 35H10C8.067 35 6.5 33.433 6.5 31.5V21.5Z"
          fill={primary}
        />
        <rect x="14" y="23.2" width="20" height="4.8" rx="2.2" fill={accent} />
      </svg>
      <span
        className={`font-serif ${textSize} font-bold tracking-tight leading-none ${textColor}`}
      >
        {SITE_NAME}
      </span>
    </Link>
  );
}
