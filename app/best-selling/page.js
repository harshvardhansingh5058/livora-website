import { redirect } from 'next/navigation';

export default function BestSellingAliasPage() {
  redirect('/products?is_best_selling=true');
}
