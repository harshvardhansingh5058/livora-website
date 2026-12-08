import Container from '@/components/ui/Container';
import { ProductGridSkeleton, Skeleton } from '@/components/ui/Skeleton';

export default function HomeSkeleton() {
  return (
    <div className="w-full">
      <div className="livora-outer">
        <Skeleton className="h-[260px] sm:h-[360px] lg:h-[460px] w-full rounded-none" />
      </div>

      <section className="livora-outer py-10 md:py-16">
        <Container>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <Skeleton key={idx} className="h-56 w-full" />
            ))}
          </div>
        </Container>
      </section>

      <section className="livora-outer py-10 md:py-16">
        <Container className="space-y-6">
          <Skeleton className="mx-auto h-10 w-80" />
          <ProductGridSkeleton count={4} />
        </Container>
      </section>

      <section className="livora-outer py-10 md:py-16">
        <Container>
          <Skeleton className="h-56 w-full" />
        </Container>
      </section>
    </div>
  );
}
