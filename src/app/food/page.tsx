import type { Metadata } from 'next';
import TabView from '@/components/TabView';

export const metadata: Metadata = { title: 'Food · Sugar Sense' };

export default function Page() {
  return <TabView view="food" />;
}
