'use client';

import Container from '@/components/ui/Container';

export default function TestimonialsSlider({ testimonials = [] }) {
  if (!testimonials || testimonials.length === 0) return null;

  const quote = testimonials[0];
  if (!quote?.message) return null;

  return (
    <section
      aria-label="Customer note"
      className="livora-outer border-b border-[#D8CEBE] bg-[#FAF6EE] py-14 md:py-24"
    >
      <Container>
        <div className="max-w-3xl space-y-6 text-left">
          <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
            From a Home
          </p>

          <blockquote className="font-serif text-[26px] sm:text-[32px] md:text-[36px] font-bold leading-[1.3] text-[#0A2947]">
            &ldquo;{quote.message.trim()}&rdquo;
          </blockquote>

          <div className="flex items-center gap-3 border-t border-[#D8CEBE] pt-4 text-[13px]">
            <span className="font-serif font-bold text-[#0A2947]">
              {quote.name}
            </span>
            {quote.designation && (
              <>
                <span className="text-[#8C6239]" aria-hidden="true">
                  &mdash;
                </span>
                <span className="text-[#555555]">{quote.designation}</span>
              </>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
