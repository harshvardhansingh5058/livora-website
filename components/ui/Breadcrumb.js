import Link from 'next/link';

export default function Breadcrumb({ items = [], centered = false }) {
  return (
    <nav aria-label="Breadcrumb" className="py-2 text-[13px]">
      <ol
        className={`flex flex-wrap items-center gap-2 text-muted ${
          centered ? 'justify-center' : ''
        }`}
      >
        <li>
          <Link
            href="/"
            className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
          >
            Home
          </Link>
        </li>

        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-2">
              <span aria-hidden="true">/</span>
              {isLast || !item.href ? (
                <span className="font-medium text-navy" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
