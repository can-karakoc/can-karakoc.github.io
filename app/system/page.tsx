import type { Metadata } from 'next';
import { SystemPage } from '@/components/system/SystemPage';

export const metadata: Metadata = { title: 'Design system', robots: { index: false } };

export default function Page() {
  return <SystemPage />;
}
