import Link from 'next/link';
import Container from '@/components/ui/Container';

export const metadata = {
  title: 'Page Not Found',
};

export default function NotFound() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container>
        <div className="max-w-xl rounded-[2px] border border-border bg-white p-8 space-y-4">
          <p className="text-[12px] font-medium text-muted">404</p>
          <h1 className="font-serif text-[24px] md:text-[30px] font-bold text-navy">
            Page not found
          </h1>
          <p className="text-[14px] text-body leading-[1.5]">
            The page or furniture item you requested could not be found.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-[2px] bg-navy px-[28px] py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
            >
              Back to Home
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-[2px] border border-navy bg-white px-[28px] py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
