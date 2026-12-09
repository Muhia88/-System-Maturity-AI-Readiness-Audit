'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  BenchmarkPreset,
  DIAGNOSTIC_QUESTIONS,
  IndustryId,
  PresetId,
  TeamSizeId,
} from '@/lib/audit-data';
import {
  buildAuditQueryString,
  computeAuditResult,
  parseAuditQueryParams,
} from '@/lib/scoring-engine';
import Navbar from './Navbar';
import Footer from './Footer';
import DiagnosticFlow from './DiagnosticFlow';
import ExecutiveScorecard from './ExecutiveScorecard';
import BookDemoModal from './BookDemoModal';

const EMPTY_ANSWERS: (number | null)[] = Array(DIAGNOSTIC_QUESTIONS.length).fill(null);

export default function AuditExperience() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [initialParsed] = useState(() => parseAuditQueryParams(searchParams));

  const [answers, setAnswers] = useState<(number | null)[]>(
    () => initialParsed.answers ?? EMPTY_ANSWERS
  );
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(() =>
    initialParsed.answers ? DIAGNOSTIC_QUESTIONS.length - 1 : 0
  );
  const [industryId, setIndustryId] = useState<IndustryId>(() => initialParsed.industryId);
  const [teamSizeId, setTeamSizeId] = useState<TeamSizeId>(() => initialParsed.teamSizeId);
  const [activePresetId, setActivePresetId] = useState<PresetId | null>(
    () => initialParsed.presetId
  );
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);

  const isComplete = useMemo(
    () =>
      answers.length === DIAGNOSTIC_QUESTIONS.length &&
      answers.every((val): val is number => typeof val === 'number' && val >= 0 && val <= 3),
    [answers]
  );

  // Sync stateful query string silently to URL
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const query = buildAuditQueryString(answers, industryId, teamSizeId);
    const nextUrl = `${pathname}${query}`;
    window.history.replaceState(null, '', nextUrl);
  }, [answers, industryId, pathname, teamSizeId]);

  const auditResult = useMemo(() => {
    if (!isComplete) return null;
    return computeAuditResult(answers as number[], industryId, teamSizeId);
  }, [answers, industryId, isComplete, teamSizeId]);

  const handleSelectAnswer = useCallback((questionIndex: number, choiceIndex: number) => {
    setActivePresetId(null);
    setAnswers((prev) => {
      const next = [...prev];
      next[questionIndex] = choiceIndex;
      return next;
    });
    if (questionIndex < DIAGNOSTIC_QUESTIONS.length - 1) {
      setCurrentQuestionIndex(questionIndex + 1);
    }
  }, []);

  const handleBack = useCallback(() => {
    setCurrentQuestionIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleApplyPreset = useCallback((preset: BenchmarkPreset) => {
    setAnswers([...preset.answers]);
    setIndustryId(preset.defaultIndustry);
    setTeamSizeId(preset.defaultTeamSize);
    setActivePresetId(preset.id);
    setCurrentQuestionIndex(DIAGNOSTIC_QUESTIONS.length - 1);
  }, []);

  const handleRetakeAudit = useCallback(() => {
    setAnswers([...EMPTY_ANSWERS]);
    setCurrentQuestionIndex(0);
    setActivePresetId(null);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#060913] text-[#F8FAFC] print:bg-white print:text-[#0F172A]">
      <Navbar onBookDemo={() => setIsBookModalOpen(true)} />

      <main className="relative flex-1 command-grid-bg print:bg-none">
        {/* Subtle top ambient command-center glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.12),transparent_70%)] print:hidden"
        />

        <div className="relative z-10">
          {auditResult ? (
            <ExecutiveScorecard
              result={auditResult}
              activePresetId={activePresetId}
              onSelectIndustry={setIndustryId}
              onSelectTeamSize={setTeamSizeId}
              onApplyPreset={handleApplyPreset}
              onRetakeAudit={handleRetakeAudit}
              onOpenBookModal={() => setIsBookModalOpen(true)}
            />
          ) : (
            <DiagnosticFlow
              answers={answers}
              currentQuestionIndex={currentQuestionIndex}
              industryId={industryId}
              teamSizeId={teamSizeId}
              isModalOpen={isBookModalOpen}
              onSelectIndustry={setIndustryId}
              onSelectTeamSize={setTeamSizeId}
              onSelectAnswer={handleSelectAnswer}
              onBack={handleBack}
              onApplyPreset={handleApplyPreset}
              onJumpToQuestion={setCurrentQuestionIndex}
            />
          )}
        </div>
      </main>

      <Footer />

      <BookDemoModal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        result={auditResult}
        industryId={industryId}
        teamSizeId={teamSizeId}
      />
    </div>
  );
}
