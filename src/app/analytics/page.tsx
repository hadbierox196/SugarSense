import type { Metadata } from 'next';
import TabView from '@/components/TabView';

export const metadata: Metadata = { title: 'Analytics · Sugar Sense' };

export default function Page() {
  return <TabView view="stats" />;
}
