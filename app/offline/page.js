'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRotateRight, faWifi } from '@fortawesome/free-solid-svg-icons';
import Container from '@/components/ui/Container';

export default function OfflinePage() {
  return (
    <section className="livora-outer bg-[#FAF6EE]/60 py-14 md:py-24">
      <Container>
        <div className="mx-auto max-w-md rounded-[2px] border border-border bg-white p-8 text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-border bg-[#FAF6EE] text-navy">
            <FontAwesomeIcon icon={faWifi} className="h-6 w-6" />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
              Offline
            </p>
            <h1 className="font-serif text-[26px] font-bold text-navy">
              You are offline
            </h1>
            <p className="text-[14px] text-body leading-[1.6]">
              Please check your internet connection and try again to continue browsing Livora.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faArrowRotateRight} className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-[2px] border border-navy bg-white px-5 text-[12px] font-medium uppercase tracking-[0.6px] text-navy hover:bg-navy hover:text-white transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
