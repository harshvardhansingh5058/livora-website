import { redirect } from 'next/navigation';

export default function OnSaleAliasPage() {
  redirect('/products?is_on_sale=true');
}
