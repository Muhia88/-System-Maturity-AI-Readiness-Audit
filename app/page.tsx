import React, { Suspense } from 'react';
import AuditExperience from '@/components/audit/AuditExperience';

export default function HomePage() {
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
