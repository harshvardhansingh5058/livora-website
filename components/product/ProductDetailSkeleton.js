import { ProductGridSkeleton, Skeleton } from '@/components/ui/Skeleton';

export default function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-10">
      <Skeleton className="h-5 w-72" />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Gallery skeleton */}
        <div className="lg:col-span-6 space-y-3">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
            {[0, 1, 2, 3].map((idx) => (
              <Skeleton key={idx} className="aspect-[4/3] w-full rounded-xl" />
            ))}
          </div>
        </div>

        {/* Right: Info skeleton */}
        <div className="lg:col-span-6 space-y-5">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-20 w-full" />
          <div className="space-y-2.5 pt-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="flex gap-3 pt-4">
            <Skeleton className="h-12 w-40 rounded-lg" />
            <Skeleton className="h-12 w-36 rounded-lg" />
            <Skeleton className="h-12 w-32 rounded-lg" />
          </div>
        </div>
      </div>

      {/* Tabs skeleton */}
      <div className="rounded-2xl border border-sage bg-white p-6 space-y-4">
        <div className="flex gap-3">
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
        <Skeleton className="h-24 w-full" />
      </div>

      {/* Related products skeleton */}
      <div className="space-y-6">
        <Skeleton className="h-8 w-52" />
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}
