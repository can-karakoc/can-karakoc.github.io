import type { Metadata } from 'next';
import { PrototypeB } from '@/components/prototypes/PrototypeB';

export const metadata: Metadata = { title: 'B · Scenes', robots: { index: false } };

export default function Page() {
  return <PrototypeB />;
}
