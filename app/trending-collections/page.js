import { redirect } from 'next/navigation';

export default function TrendingCollectionsAliasPage() {
  redirect('/products?is_new_arrivals=true');
}
