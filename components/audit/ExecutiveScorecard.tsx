'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { motion } from 'motion/react';
import {
  Building2,
  CalendarCheck,
  Check,
  Copy,
  Download,
  ExternalLink,
  RotateCcw,
  Share2,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  BENCHMARK_PRESETS,
  BenchmarkPreset,
  INDUSTRY_OPTIONS,
  IndustryId,
  TEAM_SIZE_OPTIONS,
  TeamSizeId,
} from '@/lib/audit-data';
import { AuditResult, buildAuditQueryString, formatScoreValue } from '@/lib/scoring-engine';

interface ExecutiveScorecardProps {
  result: AuditResult;
  activePresetId: string | null;
  onSelectIndustry: (industryId: IndustryId) => void;
  onSelectTeamSize: (teamSizeId: TeamSizeId) => void;
  onApplyPreset: (preset: BenchmarkPreset) => void;
  onRetakeAudit: () => void;
  onOpenBookModal: () => void;
}

const RADAR_SHORT_LABELS: Record<string, string> = {
  data: 'Data & Integration',
  workflow: 'Workflows',
  security: 'Security & Gov',
  ai: 'AI Readiness',
};

const emptySubscribe = () => () => {};

export default function ExecutiveScorecard({
  result,
  activePresetId,
  onSelectIndustry,
  onSelectTeamSize,
  onApplyPreset,
  onRetakeAudit,
  onOpenBookModal,
}: ExecutiveScorecardProps) {
  const chartMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPost, setCopiedPost] = useState(false);

  const shareUrl = useMemo(() => {
    const query = buildAuditQueryString(result.answers, result.industryId, result.teamSizeId);
    if (!chartMounted || typeof window === 'undefined') {
      return `https://infinira.org/audit${query}`;
    }
    return `${window.location.origin}${window.location.pathname}${query}`;
  }, [chartMounted, result.answers, result.industryId, result.teamSizeId]);

  const reportDate = useMemo(() => {
    if (!chartMounted) return '2026';
    return new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }, [chartMounted]);

  const radarData = result.pillarSummaries.map((p) => ({
    pillar: RADAR_SHORT_LABELS[p.pillarId] ?? p.shortName,
    currentStack: p.score,
    topQuartile: p.topQuartile,
  }));

  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (result.overallScore / 100) * circumference;

  const linkedInShareHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl
  )}`;

  const linkedInPostText = `We just ran Infinira's 90-Second System Maturity Audit: scored ${result.overallScore}/100 (${result.stage.name}) — outscoring ${result.peerPercentile}% of ${result.industryLabel} peers. Biggest unlock ahead: ${result.weakestPillar.name} (${formatScoreValue(result.weakestPillar.score)}/25). Score your stack: ${shareUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleCopyPostText = async () => {
    try {
      await navigator.clipboard.writeText(linkedInPostText);
      setCopiedPost(true);
      window.setTimeout(() => setCopiedPost(false), 2500);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <>
      {/* Interactive Command Center View (Hidden when printing) */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 print:hidden">
        {/* Top Calibration & Preset Toolbar */}
        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-[#1E293B] bg-[#0B1120]/90 p-4 backdrop-blur-md">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
                <label htmlFor="scorecard-industry" className="sr-only">
                  Industry Benchmark
                </label>
                <select
                  id="scorecard-industry"
                  value={result.industryId}
                  onChange={(e) => onSelectIndustry(e.target.value as IndustryId)}
                  className="h-9 rounded-lg border border-[#1E293B] bg-[#0F172A] px-3 text-xs font-medium text-[#F8FAFC] focus:border-[#06B6D4] focus:outline-none"
                >
                  {INDUSTRY_OPTIONS.map((ind) => (
                    <option key={ind.id} value={ind.id}>
                      {ind.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#0F172A] p-1">
                <Users className="ml-1.5 h-3.5 w-3.5 text-[#64748B] hidden sm:block" aria-hidden="true" />
                {TEAM_SIZE_OPTIONS.map((size) => {
                  const active = result.teamSizeId === size.id;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => onSelectTeamSize(size.id)}
                      className={`rounded px-2.5 py-1 font-mono-tech text-xs transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#06B6D4] text-[#060913] font-semibold'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {size.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#64748B] mr-1">Compare preset:</span>
              {BENCHMARK_PRESETS.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                      isActive
                        ? 'border-[#06B6D4] bg-[#06B6D4]/15 text-[#22D3EE]'
                        : 'border-[#1E293B] bg-[#0F172A] text-[#94A3B8] hover:border-[#334155] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {preset.label} ({preset.expectedScore})
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onRetakeAudit}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#1E293B] bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#06B6D4] whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
                <span>Retake Audit</span>
              </button>
            </div>
          </div>
        </div>

        {/* Row 1: Hero Gauge Card + Recharts 4-Pillar Radar */}
        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          {/* Left: Maturity Gauge, Stage & 4 Pillar Sub-Scores */}
          <div className="flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#0B1120]/95 p-6 backdrop-blur-md lg:col-span-7">
            <div>
              <div className="mb-6 flex flex-col gap-6 sm:flex-row sm:items-center">
                {/* Animated SVG Radial Gauge */}
                <div className="relative flex h-44 w-44 shrink-0 items-center justify-center self-center sm:self-start">
                  <svg className="h-44 w-44 -rotate-90" viewBox="0 0 176 176" aria-hidden="true">
                    <circle
                      cx="88"
                      cy="88"
                      r={radius}
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="12"
                    />
                    <motion.circle
                      cx="88"
                      cy="88"
                      r={radius}
                      fill="none"
                      stroke={result.stage.accentHex}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#94A3B8]">
                      Maturity Score
                    </span>
                    <span
                      className="font-mono-tech text-5xl font-bold tracking-tight tabular-nums"
                      style={{ color: result.stage.accentHex }}
                    >
                      {result.overallScore}
                    </span>
                    <span className="font-mono-tech text-xs text-[#64748B] tabular-nums">
                      out of 100
                    </span>
                  </div>
                </div>

                {/* Stage Classification & Peer Narrative */}
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span
                      className={`inline-flex items-center rounded border px-2.5 py-1 font-mono-tech font-semibold ${result.stage.badgeClass}`}
                    >
                      {result.stage.name}
                    </span>
                    <span className="font-mono-tech text-[#94A3B8] tabular-nums">
                      Peer Percentile: <strong className="text-[#F8FAFC]">{result.peerPercentile}th</strong>
                    </span>
                  </div>

                  <h1 className="font-display text-xl font-bold text-[#F8FAFC] sm:text-2xl [text-wrap:balance]">
                    {result.stage.subtitle}
                  </h1>

                  <p className="text-sm leading-relaxed text-[#94A3B8]">
                    {result.comparativeNarrative}
                  </p>
                </div>
              </div>

              {/* 4 Pillar Breakdown List (Clean single-elevation grid with hairline dividers) */}
              <div className="grid grid-cols-1 gap-4 border-t border-[#1E293B] pt-5 sm:grid-cols-2">
                {result.pillarSummaries.map((pillar) => {
                  const pct = Math.min(100, Math.round((pillar.score / 25) * 100));
                  const meetsTarget = pillar.score >= pillar.topQuartile;
                  return (
                    <div key={pillar.pillarId} className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-[#F8FAFC] truncate">
                          {pillar.name}
                        </span>
                        <span className="font-mono-tech text-xs tabular-nums shrink-0">
                          <strong className="text-[#F8FAFC]">{formatScoreValue(pillar.score)}</strong>
                          <span className="text-[#64748B]"> / 25</span>
                        </span>
                      </div>

                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#0F172A] border border-[#1E293B]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: meetsTarget ? '#10B981' : '#06B6D4',
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between font-mono-tech text-[11px] text-[#64748B] tabular-nums">
                        <span>Top-Quartile Target: {pillar.topQuartile}/25</span>
                        <span className={pillar.gapIndexPts > 0 ? 'text-[#F59E0B]' : 'text-[#10B981]'}>
                          {pillar.gapIndexPts > 0 ? `-${pillar.gapIndexPts} idx pts` : 'On target'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: 4-Pillar Recharts Radar Chart */}
          <div className="flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#0B1120]/95 p-6 backdrop-blur-md lg:col-span-5">
            <div className="mb-2 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                  4-Pillar Capability Radar
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Current Stack vs. {result.industryLabel} Top Quartile
                </p>
              </div>
              <span className="font-mono-tech text-xs text-[#64748B] tabular-nums">
                Scale: 0–25
              </span>
            </div>

            <div className="h-[310px] w-full">
              {chartMounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                    <PolarGrid stroke="#1E293B" />
                    <PolarAngleAxis
                      dataKey="pillar"
                      tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 500 }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 25]}
                      tickCount={6}
                      tick={{ fill: '#64748B', fontSize: 10 }}
                      axisLine={false}
                    />
                    <Radar
                      name="Your Current Stack"
                      dataKey="currentStack"
                      stroke="#06B6D4"
                      strokeWidth={2}
                      fill="#06B6D4"
                      fillOpacity={0.25}
                    />
                    <Radar
                      name="Industry Top-Quartile"
                      dataKey="topQuartile"
                      stroke="#6366F1"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      fill="#6366F1"
                      fillOpacity={0.1}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#060913',
                        borderColor: '#1E293B',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#F8FAFC',
                      }}
                    />
                    <Legend
                      wrapperStyle={{
                        fontSize: '12px',
                        paddingTop: '8px',
                        color: '#94A3B8',
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-lg border border-[#1E293B] bg-[#0F172A]/40 text-xs text-[#64748B]">
                  Loading capability radar…
                </div>
              )}
            </div>

            <div className="mt-2 flex items-center justify-between border-t border-[#1E293B] pt-3 text-xs text-[#94A3B8]">
              <span>Primary Bottleneck</span>
              <span className="font-mono-tech font-semibold text-[#F8FAFC] tabular-nums">
                {result.weakestPillar.shortName} ({formatScoreValue(result.weakestPillar.score)}/25)
              </span>
            </div>
          </div>
        </div>

        {/* Row 2: Viral LinkedIn Sharing, PDF Export & Consultation CTA Toolbar */}
        <div className="mb-8 flex flex-col gap-4 rounded-xl border border-[#1E293B] bg-[#0B1120]/95 p-5 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
              Share, Export &amp; Act on Your Diagnostic
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Your answers and peer benchmarks are encoded in the URL for instant executive sharing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#06B6D4] whitespace-nowrap cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                  <span className="text-[#10B981]">Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
                  <span>Copy Shareable Audit Link</span>
                </>
              )}
            </button>

            <a
              href={linkedInShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#06B6D4] whitespace-nowrap"
            >
              <Share2 className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
              <span>Post Score to LinkedIn</span>
              <ExternalLink className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopyPostText}
              className="inline-flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#06B6D4] hover:text-[#F8FAFC] whitespace-nowrap cursor-pointer"
            >
              {copiedPost ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                  <span className="text-[#10B981]">Post Text Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy LinkedIn Summary</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#06B6D4] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
              <span>Download Executive Scorecard (PDF)</span>
            </button>

            <button
              type="button"
              onClick={onOpenBookModal}
              className="inline-flex items-center gap-2 rounded-lg bg-[#06B6D4] px-4 py-2 text-xs font-semibold text-[#060913] transition-colors hover:bg-[#22D3EE] whitespace-nowrap cursor-pointer"
            >
              <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Book Architecture Review</span>
            </button>
          </div>
        </div>

        {/* Row 3: Dynamic Ranked 30 / 60 / 90-Day Remediation Roadmap */}
        <section aria-labelledby="roadmap-heading" className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="roadmap-heading" className="font-display text-xl font-bold text-[#F8FAFC]">
                Prioritized 30 / 60 / 90-Day Remediation Roadmap
              </h2>
              <p className="text-sm text-[#94A3B8]">
                Sequenced automatically from your largest capability deficits relative to {result.industryLabel} leaders.
              </p>
            </div>
            <span className="font-mono-tech text-xs text-[#64748B]">
              Ranked lowest-to-highest pillar parity
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {result.roadmap.map((item) => (
              <article
                key={item.phaseIndex}
                className="flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#0B1120]/95 p-6 backdrop-blur-md"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] pb-3">
                    <div className="font-mono-tech text-xs font-semibold text-[#06B6D4] tabular-nums">
                      {item.timeframe} · {item.phaseLabel}
                    </div>
                    <div className="font-mono-tech text-xs text-[#94A3B8] tabular-nums">
                      {formatScoreValue(item.currentScore)}/25 → {item.targetScore}/25
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#94A3B8]">
                      Target Pillar: <span className="text-[#F8FAFC]">{item.pillarName}</span>
                    </p>
                    <h3 className="font-display text-base font-semibold leading-snug text-[#F8FAFC]">
                      {item.template.initiativeTitle}
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-[#94A3B8]">
                    {item.template.technicalDeliverable}
                  </p>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-[#1E293B] pt-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#10B981]">
                    <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.template.expectedImpact}</span>
                  </div>
                  <div className="text-xs text-[#64748B]">
                    Capability:{' '}
                    <span className="font-medium text-[#F8FAFC]">
                      {item.template.infiniraCapability}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Dedicated Boardroom White-Background Print Report (Visible only during @media print) */}
      <div className="hidden print:block bg-white text-[#0F172A] p-2">
        <div className="border-b-2 border-[#0F172A] pb-4 mb-5 flex items-start justify-between">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#0284C7] font-semibold">
              Infinira · https://infinira.org
            </p>
            <h1 className="font-display text-2xl font-bold text-[#0F172A] mt-1">
              Infinira System Maturity &amp; AI Readiness Scorecard
            </h1>
            <p className="text-xs text-[#475569] mt-1">
              The Infinite Era — Digitalizing Systems. Innervating Worlds.
            </p>
          </div>
          <div className="text-right text-xs text-[#334155] font-mono-tech tabular-nums space-y-0.5">
            <div>Generated: {reportDate}</div>
            <div>Industry: {result.industryLabel}</div>
            <div>Headcount: {result.teamSizeLabel}</div>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-4 border border-[#CBD5E1] rounded-lg p-4 mb-5 bg-[#F8FAFC]">
          <div>
            <div className="text-[11px] font-mono-tech uppercase text-[#475569]">
              Overall Maturity Score
            </div>
            <div className="font-mono-tech text-4xl font-bold text-[#0F172A] tabular-nums mt-1">
              {result.overallScore}
              <span className="text-base font-normal text-[#64748B]"> / 100</span>
            </div>
          </div>
          <div>
            <div className="text-[11px] font-mono-tech uppercase text-[#475569]">
              Classification
            </div>
            <div className="text-sm font-bold text-[#0F172A] mt-1">{result.stage.name}</div>
            <div className="text-xs text-[#475569] mt-0.5">{result.stage.subtitle}</div>
          </div>
          <div>
            <div className="text-[11px] font-mono-tech uppercase text-[#475569]">
              Peer Benchmark
            </div>
            <div className="font-mono-tech text-xl font-bold text-[#0284C7] tabular-nums mt-1">
              {result.peerPercentile}th Percentile
            </div>
            <div className="text-xs text-[#475569] mt-0.5">
              #1 Bottleneck: {result.weakestPillar.shortName}
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#334155] mb-5 border border-[#E2E8F0] rounded p-3">
          <strong>Benchmark Assessment:</strong> {result.comparativeNarrative}
        </p>

        {/* Pillar Breakdown Table */}
        <h2 className="font-display text-sm font-bold uppercase tracking-wide text-[#0F172A] mb-2">
          Four-Pillar Diagnostic Breakdown
        </h2>
        <table className="w-full border-collapse border border-[#CBD5E1] text-xs mb-6">
          <thead>
            <tr className="bg-[#F1F5F9] text-left text-[#0F172A]">
              <th className="border border-[#CBD5E1] px-3 py-2 font-semibold">Diagnostic Pillar</th>
              <th className="border border-[#CBD5E1] px-3 py-2 font-semibold text-right">
                Your Score
              </th>
              <th className="border border-[#CBD5E1] px-3 py-2 font-semibold text-right">
                Top-Quartile Target
              </th>
              <th className="border border-[#CBD5E1] px-3 py-2 font-semibold text-right">
                Readiness Gap
              </th>
            </tr>
          </thead>
          <tbody className="font-mono-tech tabular-nums">
            {result.pillarSummaries.map((p) => (
              <tr key={p.pillarId}>
                <td className="border border-[#CBD5E1] px-3 py-2 font-sans font-medium text-[#0F172A]">
                  {p.name}
                </td>
                <td className="border border-[#CBD5E1] px-3 py-2 text-right font-semibold">
                  {formatScoreValue(p.score)} / 25
                </td>
                <td className="border border-[#CBD5E1] px-3 py-2 text-right text-[#475569]">
                  {p.topQuartile} / 25
                </td>
                <td className="border border-[#CBD5E1] px-3 py-2 text-right">
                  {p.gapIndexPts > 0 ? `-${p.gapIndexPts} index pts` : 'On Target'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 30/60/90 Day Roadmap */}
        <h2 className="font-display text-sm font-bold uppercase tracking-wide text-[#0F172A] mb-2">
          Ranked 30 / 60 / 90-Day Remediation Roadmap
        </h2>
        <div className="space-y-3 mb-6">
          {result.roadmap.map((item) => (
            <div key={item.phaseIndex} className="border border-[#CBD5E1] rounded p-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A] mb-1">
                <span>
                  {item.timeframe} ({item.phaseLabel}) — {item.template.initiativeTitle}
                </span>
                <span className="font-mono-tech tabular-nums text-[#0284C7]">
                  {item.pillarName}: {formatScoreValue(item.currentScore)}/25 → {item.targetScore}/25
                </span>
              </div>
              <p className="text-xs text-[#334155] leading-relaxed mb-1">
                {item.template.technicalDeliverable}
              </p>
              <div className="text-[11px] text-[#475569]">
                <strong>Expected Impact:</strong> {item.template.expectedImpact} ·{' '}
                <strong>Infinira Capability:</strong> {item.template.infiniraCapability}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-[#CBD5E1] pt-3 flex items-center justify-between text-[11px] text-[#475569]">
          <span>Schedule an architecture review with Infinira Engineering at hello@infinira.org</span>
          <span className="font-mono-tech">https://infinira.org/audit</span>
        </div>
      </div>
    </>
  );
}
