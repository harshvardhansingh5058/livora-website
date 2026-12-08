import { redirect } from 'next/navigation';

export default function TopRatedAliasPage() {
  redirect('/products?is_featured=true');
}
