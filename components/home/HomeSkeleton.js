import { ProductGridSkeleton, Skeleton } from '@/components/ui/Skeleton';

export default function HomeSkeleton() {
  return (
    <div className="space-y-14 pb-16">
      {/* Hero Skeleton */}
      <Skeleton className="h-[420px] sm:h-[480px] w-full rounded-none bg-navy/15" />

      {/* 3 Promo Cards Skeleton */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <Skeleton key={idx} className="h-56 w-full rounded-xl" />
          ))}
        </div>
      </section>

      {/* Tabbed Products Skeleton */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-10 w-72 rounded-lg" />
        </div>
        <ProductGridSkeleton count={4} />
      </section>

      {/* Banner Skeleton */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Skeleton className="h-64 w-full rounded-2xl" />
      </section>

      {/* Bestselling Carousel Skeleton */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <Skeleton className="h-8 w-56 mx-auto" />
        <ProductGridSkeleton count={4} />
      </section>
    </div>
  );
}
