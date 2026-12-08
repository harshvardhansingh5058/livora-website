import Container from '@/components/ui/Container';
import { ProductGridSkeleton, Skeleton } from '@/components/ui/Skeleton';

export default function ProductsPageSkeleton() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-10 w-64" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="rounded-[2px] border border-border bg-white p-5 space-y-5">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-36 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          </aside>

          <div className="lg:col-span-9 space-y-6">
            <Skeleton className="h-14 w-full" />
            <ProductGridSkeleton count={8} />
          </div>
        </div>
      </Container>
    </section>
  );
}
