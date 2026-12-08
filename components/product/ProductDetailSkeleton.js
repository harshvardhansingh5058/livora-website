import Container from '@/components/ui/Container';
import { ProductGridSkeleton, Skeleton } from '@/components/ui/Skeleton';

export default function ProductDetailSkeleton() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-10">
        <div className="border-b border-border pb-6 space-y-3 flex flex-col items-center">
          <Skeleton className="h-9 w-72" />
          <Skeleton className="h-4 w-56" />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <Skeleton className="aspect-[4/3] w-full" />
            <div className="flex justify-center gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <Skeleton key={idx} className="w-20 sm:w-24 aspect-[4/3]" />
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-11 w-56" />
            <div className="space-y-2 pt-2">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-4 w-52" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
        </div>

        <Skeleton className="h-36 w-full" />

        <div className="space-y-6">
          <Skeleton className="h-7 w-48" />
          <ProductGridSkeleton count={5} />
        </div>
      </Container>
    </section>
  );
}
