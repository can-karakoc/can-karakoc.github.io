import type { Metadata } from 'next';
import { PrototypeC } from '@/components/prototypes/PrototypeC';

export const metadata: Metadata = { title: 'C · Hero spectacle', robots: { index: false } };

export default function Page() {
  return <PrototypeC />;
}
