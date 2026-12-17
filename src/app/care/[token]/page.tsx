import type { Metadata } from 'next';
import FamilyView from '@/components/care/FamilyView';

// Links are private: keep them out of search results and don't leak the token in referrers.
export const metadata: Metadata = {
  title: 'Family view · Sugar Sense',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default function Page({ params }: { params: { token: string } }) {
  return <FamilyView token={params.token} />;
}
