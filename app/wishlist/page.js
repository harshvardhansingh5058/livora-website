import WishlistClient from '@/components/wishlist/WishlistClient';

export const metadata = {
  title: 'My Wishlist',
  description: 'View and manage your saved Livora furniture pieces.',
};

export default function WishlistPage() {
  return <WishlistClient />;
}
