import type { Metadata } from 'next';
import CareHub from '@/components/care/CareHub';

export const metadata: Metadata = { title: 'Care circle · Sugar Sense' };

export default function Page() {
  return <CareHub />;
}
