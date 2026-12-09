'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, Mail, Send, X } from 'lucide-react';
import { INDUSTRY_PROFILES, IndustryId, TEAM_SIZE_PROFILES, TeamSizeId } from '@/lib/audit-data';
import { AuditResult, formatScoreValue } from '@/lib/scoring-engine';

interface BookDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: AuditResult | null;
  industryId: IndustryId;
  teamSizeId: TeamSizeId;
}

const ROLE_OPTIONS = [
  'CTO / VP Engineering',
  'COO / VP Operations',
  'Founder / CEO',
  'Head of IT / Architecture',
];

const FREE_EMAIL_DOMAINS = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com'];

export default function BookDemoModal({
  isOpen,
  onClose,
  result,
  industryId,
  teamSizeId,
}: BookDemoModalProps) {
  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState(ROLE_OPTIONS[0]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const industryLabel = result?.industryLabel ?? INDUSTRY_PROFILES[industryId].label;
  const teamSizeLabel = result?.teamSizeLabel ?? TEAM_SIZE_PROFILES[teamSizeId].label;

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const emailDomain = workEmail.trim().split('@')[1]?.toLowerCase() ?? '';
  const isFreeDomain = Boolean(emailDomain && FREE_EMAIL_DOMAINS.includes(emailDomain));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = workEmail.trim();
    const trimmedCompany = companyName.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (!trimmedCompany) {
      setError('Please enter your company name.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  const briefLines = [
    'INFINIRA ARCHITECTURE REVIEW BRIEF',
    '----------------------------------',
    `Company: ${companyName.trim()}`,
    `Contact: ${workEmail.trim()} (${role})`,
    `Industry & Size: ${industryLabel} (${teamSizeLabel} employees)`,
    result
      ? `Maturity Score: ${result.overallScore}/100 (${result.stage.name})`
      : 'Maturity Score: Diagnostic in progress',
    result
      ? `Peer Percentile: ${result.peerPercentile}th percentile`
      : 'Peer Percentile: Pending completion',
    result
      ? `#1 Weakest Pillar: ${result.weakestPillar.name} (${formatScoreValue(result.weakestPillar.score)}/25)`
      : '#1 Weakest Pillar: Pending completion',
    result ? `30-Day Priority: ${result.roadmap[0].template.initiativeTitle}` : '',
    notes.trim() ? `Context Notes: ${notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const mailtoHref = `mailto:hello@infinira.org?subject=${encodeURIComponent(
    `Architecture Review: ${companyName.trim() || 'Infinira Audit'}${
      result ? ` (Score ${result.overallScore}/100)` : ''
    }`
  )}&body=${encodeURIComponent(briefLines)}`;

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(briefLines);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2500);
    } catch {
      // Clipboard restricted
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-demo-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#060913]/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-xl border border-[#1E293B] bg-[#0B1120] p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#06B6D4]">
                  Infinira Architecture Review
                </p>
                <h2 id="book-demo-title" className="font-display text-xl font-bold text-[#F8FAFC] mt-1">
                  {submitted ? 'Consultation Brief Ready' : 'Book Your Architecture Review'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1E293B] bg-[#0F172A] text-[#94A3B8] hover:border-[#06B6D4] hover:text-[#F8FAFC] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Diagnostic Telemetry Context Summary */}
            <div className="mb-5 rounded-lg border border-[#1E293B] bg-[#0F172A] p-3.5 text-xs">
              {result ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[#64748B]">Audit Score &amp; Stage</div>
                    <div className="mt-0.5 font-mono-tech font-semibold text-[#F8FAFC] tabular-nums">
                      {result.overallScore}/100 · Stage {result.stage.stageNumber}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">#1 Weakest Pillar</div>
                    <div className="mt-0.5 font-mono-tech font-semibold text-[#F59E0B] tabular-nums">
                      {result.weakestPillar.shortName} ({formatScoreValue(result.weakestPillar.score)}/25)
                    </div>
                  </div>
                  <div className="col-span-2 border-t border-[#1E293B] pt-2 text-[#94A3B8]">
                    Calibrated for <strong className="text-[#F8FAFC]">{industryLabel}</strong> ·{' '}
                    <span className="font-mono-tech tabular-nums">{teamSizeLabel}</span> employees
                  </div>
                </div>
              ) : (
                <div className="text-[#94A3B8] leading-relaxed">
                  Calibrated for <strong className="text-[#F8FAFC]">{industryLabel}</strong> (
                  <span className="font-mono-tech tabular-nums">{teamSizeLabel}</span> employees).
                  Complete the 8-question diagnostic anytime to attach your Maturity Score to this brief.
                </div>
              )}
            </div>

            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="work-email" className="mb-1.5 block text-xs font-medium text-[#F8FAFC]">
                    Work Email <span className="text-[#EF4444]">*</span>
                  </label>
                  <input
                    id="work-email"
                    type="email"
                    required
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    placeholder="cto@company.com"
                    className="h-10 w-full rounded-lg border border-[#1E293B] bg-[#060913] px-3 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:border-[#06B6D4] focus:outline-none"
                  />
                  {isFreeDomain && (
                    <p className="mt-1 text-[11px] text-[#F59E0B]">
                      Tip: Corporate email addresses help our solutions architects prepare peer benchmarks.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="company-name" className="mb-1.5 block text-xs font-medium text-[#F8FAFC]">
                      Company Name <span className="text-[#EF4444]">*</span>
                    </label>
                    <input
                      id="company-name"
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Acme Logistics Inc."
                      className="h-10 w-full rounded-lg border border-[#1E293B] bg-[#060913] px-3 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:border-[#06B6D4] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="exec-role" className="mb-1.5 block text-xs font-medium text-[#F8FAFC]">
                      Role / Title
                    </label>
                    <select
                      id="exec-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#1E293B] bg-[#060913] px-3 text-sm text-[#F8FAFC] focus:border-[#06B6D4] focus:outline-none"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="bottleneck-note" className="mb-1.5 block text-xs font-medium text-[#F8FAFC]">
                    Primary Integration or Automation Goal
                  </label>
                  <textarea
                    id="bottleneck-note"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      result
                        ? `e.g., Unblocking ${result.weakestPillar.shortName} before Q3 expansion...`
                        : 'e.g., Replacing manual ERP-CRM CSV reconciliations with unified workflows...'
                    }
                    className="w-full rounded-lg border border-[#1E293B] bg-[#060913] p-3 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:border-[#06B6D4] focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="text-xs font-medium text-[#EF4444]" role="alert">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-[#1E293B] bg-[#0F172A] px-4 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#06B6D4] px-4 py-2 text-xs font-semibold text-[#060913] hover:bg-[#22D3EE] transition-colors cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Generate Pre-Qualified Brief</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 p-3 text-xs text-[#6EE7B7]">
                  Your diagnostic brief is pre-qualified for Infinira Engineering (`hello@infinira.org`).
                </div>

                <pre className="max-h-52 overflow-auto rounded-lg border border-[#1E293B] bg-[#060913] p-3.5 font-mono-tech text-xs leading-relaxed text-[#CBD5E1] whitespace-pre-wrap">
                  {briefLines}
                </pre>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-lg border border-[#1E293B] bg-[#0F172A] px-3 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    Edit Details
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#06B6D4] transition-colors cursor-pointer"
                    >
                      {copiedBrief ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                          <span className="text-[#10B981]">Brief Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
                          <span>Copy Brief</span>
                        </>
                      )}
                    </button>

                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#06B6D4] px-4 py-2 text-xs font-semibold text-[#060913] hover:bg-[#22D3EE] transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Send to hello@infinira.org</span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
