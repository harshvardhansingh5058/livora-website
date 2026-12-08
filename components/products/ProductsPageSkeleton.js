import { ProductGridSkeleton, Skeleton } from '@/components/ui/Skeleton';

export default function ProductsPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Skeleton className="h-5 w-48" />
      <div className="space-y-2">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="rounded-xl border border-sage bg-white p-5 space-y-5">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <Skeleton className="h-14 w-full rounded-xl" />
          <ProductGridSkeleton count={6} />
        </div>
      </div>
    </div>
  );
}
