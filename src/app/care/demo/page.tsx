import type { Metadata } from 'next';
import DemoFamily from '@/components/care/DemoFamily';

export const metadata: Metadata = { title: 'Family view preview · Sugar Sense', robots: { index: false, follow: false } };

export default function Page({ searchParams }: { searchParams: { state?: string } }) {
  return <DemoFamily state={searchParams.state || 'ok'} />;
}
