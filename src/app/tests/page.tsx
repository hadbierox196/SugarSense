import type { Metadata } from 'next';
import TabView from '@/components/TabView';

export const metadata: Metadata = { title: 'Tests · Sugar Sense' };

export default function Page() {
  return <TabView view="tests" />;
}
