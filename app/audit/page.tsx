import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import AuditExperience from '@/components/audit/AuditExperience';

export const metadata: Metadata = {
  title: 'Infinira System Maturity & AI Readiness Audit | 90-Second Enterprise Stack Score',
  description:
    'Score your enterprise software architecture in 90 seconds across data integration, workflow automation, security governance, and AI readiness. Get peer benchmarks and a 30/60/90-day roadmap.',
  openGraph: {
    title: '72% of Growing Firms Stall at Stage 2 Integration — Score Your Stack in 90 Seconds',
    description:
      "Benchmark your company's system maturity (0–100) against industry peers, uncover your #1 operational bottleneck, and export a 1-page Executive Scorecard PDF.",
    url: 'https://infinira.org/audit',
    siteName: 'Infinira',
    type: 'website',
  },
};

export default function AuditPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#060913] flex items-center justify-center text-sm text-[#94A3B8]">
          Loading Infinira System Maturity Audit…
        </div>
      }
    >
      <AuditExperience />
    </Suspense>
  );
}
