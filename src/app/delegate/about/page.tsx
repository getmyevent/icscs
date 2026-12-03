import { Metadata } from 'next';
import { DelegateAbout } from '../../../components/delegate/DelegateAbout';

export const metadata: Metadata = {
  title: 'About GetMyEvent | SC-IV 2026',
  description: 'Meet the founders, mentors, and team behind GetMyEvent.',
};

export default function AboutPage() {
  return <DelegateAbout />;
}
