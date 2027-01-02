import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faChair } from '@fortawesome/free-solid-svg-icons';
import Container from '@/components/ui/Container';

export const metadata = {
  title: 'Page Not Found',
};

export default function NotFound() {
  return (
    <section className="livora-outer bg-[#FAF6EE]/60 py-14 md:py-24">
      <Container>
        <div className="mx-auto max-w-xl rounded-[2px] border border-border bg-white p-8 md:p-10 text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-border bg-[#FAF6EE] text-navy">
            <FontAwesomeIcon icon={faChair} className="h-6 w-6" />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
              Error 404
            </p>
            <h1 className="font-serif text-[26px] md:text-[34px] font-bold text-navy leading-[1.2]">
              Page not found
            </h1>
            <p className="text-[14px] text-body leading-[1.6]">
              The page or furniture piece you requested could not be found or may have moved.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[2px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors duration-150"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
            <Link
              href="/products"
              className="inline-flex h-11 items-center justify-center rounded-[2px] border border-navy bg-white px-6 text-[12px] font-medium uppercase tracking-[0.6px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
