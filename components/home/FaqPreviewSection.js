'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faMinus } from '@fortawesome/free-solid-svg-icons';
import Container from '@/components/ui/Container';

export default function FaqPreviewSection({ faqs = [] }) {
  const [openId, setOpenId] = useState(faqs?.[0]?._id || null);

  if (!faqs || faqs.length === 0) return null;

  return (
    <section
      aria-label="Frequently asked questions"
      className="livora-outer py-10 md:py-16"
    >
      <Container className="space-y-6">
        <div className="flex items-center gap-4">
          <h2 className="font-serif text-[20px] font-bold text-navy shrink-0">
            Frequently Asked Questions
          </h2>
          <div className="h-px flex-1 bg-border" />
          <Link
            href="/frequently-questions"
            className="text-[13px] font-medium text-navy hover:underline shrink-0"
          >
            View all
          </Link>
        </div>

        <div className="divide-y divide-border border-y border-border bg-white">
          {faqs.map((faq, idx) => {
            const key = faq._id || idx;
            const isOpen = openId === key;

            return (
              <div key={key} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : key)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <h3 className="font-serif text-[15px] font-bold text-navy">
                    {faq.question}
                  </h3>
                  <FontAwesomeIcon
                    icon={isOpen ? faMinus : faPlus}
                    className="h-3.5 w-3.5 shrink-0 text-body"
                  />
                </button>

                {isOpen && (
                  <p className="mt-2.5 pr-8 text-[14px] text-body leading-[1.5]">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
