import type { Metadata } from 'next';
import { PrototypeA } from '@/components/prototypes/PrototypeA';

export const metadata: Metadata = { title: 'A · One living background', robots: { index: false } };

export default function Page() {
  return <PrototypeA />;
}
