'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faChevronDown } from '@fortawesome/free-solid-svg-icons';

export default function FaqPreviewSection({ faqs = [] }) {
  const [openId, setOpenId] = useState(faqs?.[0]?._id || null);

  if (!faqs || faqs.length === 0) return null;

  return (
    <section aria-label="Frequently asked questions" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-sage bg-white p-6 sm:p-10 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-sage pb-5 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
              Need Help?
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-navy">
              Frequently Asked Questions
            </h2>
          </div>

          <Link
            href="/frequently-questions"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brown hover:text-navy transition-colors"
          >
            <span>View all</span>
            <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
          </Link>
        </div>

        <div className="divide-y divide-sage/70">
          {faqs.map((faq, idx) => {
            const key = faq._id || idx;
            const isOpen = openId === key;

            return (
              <div key={key} className="py-3.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : key)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-1 text-left cursor-pointer group"
                >
                  <div className="space-y-1">
                    {faq.category && (
                      <span className="inline-block rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-semibold text-brown">
                        {faq.category}
                      </span>
                    )}
                    <h3 className="font-serif text-base sm:text-lg font-semibold text-navy group-hover:text-brown transition-colors">
                      {faq.question}
                    </h3>
                  </div>

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sage text-navy transition-all ${
                      isOpen ? 'bg-navy text-white border-navy rotate-180' : 'bg-cream-soft'
                    }`}
                  >
                    <FontAwesomeIcon icon={faChevronDown} className="h-3 w-3" />
                  </span>
                </button>

                {isOpen && (
                  <p className="mt-2 pr-10 text-sm text-navy/80 leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
