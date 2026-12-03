import { Metadata } from 'next';
import { DelegateAccommodation } from '../../../../components/delegate/DelegateAccommodation';

export const metadata: Metadata = {
  title: 'Accommodation Details | SC-IV 2026',
  description: 'View room allotment status and venue details for SC-IV 2026.',
};

export default function AccommodationPage() {
  return <DelegateAccommodation />;
}
