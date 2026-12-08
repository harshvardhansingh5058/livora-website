import DashboardClient from '@/components/dashboard/DashboardClient';

export const metadata = {
  title: 'My Dashboard',
  description: 'Manage your Livora profile, saved addresses, and account password.',
};

export default function MyDashboardPage() {
  return <DashboardClient />;
}
