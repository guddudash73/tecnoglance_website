import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CareerDetailView } from '../../../components/pages/CareerDetailView';
import { createPageMetadata } from '../../../lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Open Position | Careers',
  description:
    'View full job description, eligibility, open positions, and apply online for open roles at Tecnoglance Consulting Pvt. Ltd.',
  path: '/careers/position',
  image: '/assets/generated/careers-odisha.webp',
});

export default function CareerPositionPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white pt-32 pb-20">
          <div data-rail="all" className="tc-band px-5 text-sm text-[#64748B] md:px-7 lg:px-9">
            Loading position details…
          </div>
        </div>
      }
    >
      <CareerDetailView />
    </Suspense>
  );
}
