import Container from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';

export default function ProductsPageSkeleton() {
  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-8">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-24 w-full" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[228px_minmax(0,1fr)]">
          <div className="hidden lg:block space-y-5 pr-4 border-r border-border">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-9 w-36" />
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div key={idx} className="space-y-3">
                  <Skeleton className="aspect-[4/3] w-full" />
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
