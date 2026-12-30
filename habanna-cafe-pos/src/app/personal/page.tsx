import type { Metadata } from 'next';
import { StaffView } from '@/components/StaffView';

export const metadata: Metadata = { title: 'Personal' };

export default function Page() {
  return <StaffView />;
}
