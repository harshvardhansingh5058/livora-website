import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faCompass,
  faCouch,
} from '@fortawesome/free-solid-svg-icons';

export const metadata = {
  title: 'Page Not Found',
};

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div className="w-full rounded-2xl border border-sage bg-white p-10 shadow-sm">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-cream text-brown">
          <FontAwesomeIcon icon={faCouch} className="h-7 w-7" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
          Error 404
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-navy sm:text-5xl">
          Space Not Found
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm text-navy/75 leading-relaxed">
          The page or furniture collection you are looking for may have been moved,
          renamed, or is no longer available in our catalogue.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-navy px-6 py-3 text-sm font-medium text-white hover:bg-brown transition-colors"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-lg border border-sage bg-cream-soft px-6 py-3 text-sm font-medium text-navy hover:border-brown hover:text-brown transition-colors"
          >
            <FontAwesomeIcon icon={faCompass} className="h-3.5 w-3.5" />
            <span>Browse Catalogue</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
