'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import Container from '@/components/ui/Container';

export default function FaqPreviewSection({ faqs = [] }) {
  const visibleFaqs = Array.isArray(faqs) ? faqs.slice(0, 4) : [];
  const [openId, setOpenId] = useState(visibleFaqs[0]?._id || null);

  if (visibleFaqs.length === 0) return null;

  return (
    <section
      aria-label="Frequently asked questions"
      className="livora-outer bg-[#FAF6EE] py-14 md:py-20"
    >
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-4 text-left space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
              Questions
            </p>
            <h2 className="font-serif text-[26px] md:text-[30px] font-bold text-[#0A2947] leading-[1.15]">
              Before You Order
            </h2>
            <div className="pt-2">
              <Link
                href="/frequently-questions"
                className="inline-block border-b border-[#0A2947] pb-0.5 text-[12px] font-bold uppercase tracking-[0.8px] text-[#0A2947] hover:opacity-75"
              >
                All Questions &rarr;
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#D8CEBE] border-y border-[#D8CEBE] text-left">
            {visibleFaqs.map((faq, idx) => {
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
                    <h3 className="font-serif text-[16px] font-bold text-[#0A2947]">
                      {faq.question}
                    </h3>
                    <FontAwesomeIcon
                      icon={isOpen ? faMinus : faPlus}
                      className="h-3.5 w-3.5 shrink-0 text-[#8C6239]"
                    />
                  </button>

                  {isOpen && (
                    <p className="mt-2.5 pr-8 text-[14px] text-[#555555] leading-[1.6]">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
