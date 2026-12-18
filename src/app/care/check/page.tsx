import type { Metadata } from 'next';
import CheckClient from './CheckClient';

export const metadata: Metadata = { title: 'Connection check · Sugar Sense', robots: { index: false, follow: false } };

export default function Page() {
  return <CheckClient />;
}
