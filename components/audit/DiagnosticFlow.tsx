'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Layers,
  Users,
  Zap,
} from 'lucide-react';
import {
  BENCHMARK_PRESETS,
  BenchmarkPreset,
  DIAGNOSTIC_QUESTIONS,
  INDUSTRY_OPTIONS,
  IndustryId,
  PILLARS,
  TEAM_SIZE_OPTIONS,
  TeamSizeId,
} from '@/lib/audit-data';

interface DiagnosticFlowProps {
  answers: (number | null)[];
  currentQuestionIndex: number;
  industryId: IndustryId;
  teamSizeId: TeamSizeId;
  isModalOpen: boolean;
  onSelectIndustry: (industryId: IndustryId) => void;
  onSelectTeamSize: (teamSizeId: TeamSizeId) => void;
  onSelectAnswer: (questionIndex: number, choiceIndex: number) => void;
  onBack: () => void;
  onApplyPreset: (preset: BenchmarkPreset) => void;
  onJumpToQuestion: (index: number) => void;
}

export default function DiagnosticFlow({
  answers,
  currentQuestionIndex,
  industryId,
  teamSizeId,
  isModalOpen,
  onSelectIndustry,
  onSelectTeamSize,
  onSelectAnswer,
  onBack,
  onApplyPreset,
  onJumpToQuestion,
}: DiagnosticFlowProps) {
  const [pendingChoice, setPendingChoice] = useState<number | null>(null);
  const question = DIAGNOSTIC_QUESTIONS[currentQuestionIndex];
  const pillar = PILLARS[question.pillarId];
  const currentSelected = answers[currentQuestionIndex];
  const progressPercent = Math.round(((currentQuestionIndex + 1) / DIAGNOSTIC_QUESTIONS.length) * 100);

  const handleChoose = (choiceIdx: number) => {
    if (pendingChoice !== null) return;
    setPendingChoice(choiceIdx);
    window.setTimeout(() => {
      onSelectAnswer(currentQuestionIndex, choiceIdx);
      setPendingChoice(null);
    }, 150);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        e.preventDefault();
        const choiceIdx = Number(e.key) - 1;
        if (pendingChoice === null) {
          setPendingChoice(choiceIdx);
          window.setTimeout(() => {
            onSelectAnswer(currentQuestionIndex, choiceIdx);
            setPendingChoice(null);
          }, 150);
        }
      } else if (
        (e.key === 'Backspace' || e.key === 'ArrowLeft') &&
        currentQuestionIndex > 0 &&
        pendingChoice === null
      ) {
        e.preventDefault();
        onBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQuestionIndex, isModalOpen, onBack, onSelectAnswer, pendingChoice]);

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Hero Header */}
      <div className="mb-8 space-y-4">
        <p className="font-mono-tech text-xs font-medium tracking-wider text-[#06B6D4]">
          90-Second Architecture Diagnostic
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl lg:text-[42px] lg:leading-[1.15] max-w-3xl [text-wrap:balance]">
          Measure Your System Maturity &amp; AI Readiness
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-[#94A3B8]">
          Answer 8 diagnostic questions across data integration, workflow automation, governance, and AI infrastructure—benchmarked instantly against industry peers.
        </p>
      </div>

      {/* 1-Click Benchmark Presets */}
      <div className="mb-6 rounded-xl border border-[#1E293B] bg-[#0B1120]/90 p-4 backdrop-blur-md">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-[#94A3B8]">
            <Zap className="h-4 w-4 text-[#06B6D4] shrink-0" aria-hidden="true" />
            <span>Preview a live scorecard immediately with an industry archetype:</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:items-center">
            {BENCHMARK_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className="inline-flex items-center justify-between gap-2 rounded-lg border border-[#1E293B] bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition-colors duration-150 hover:border-[#06B6D4] hover:text-[#22D3EE] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
              >
                <span>{preset.label}</span>
                <span className="font-mono-tech text-[#06B6D4] tabular-nums">
                  {preset.expectedScore}/100
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Calibration Context Bar: Industry & Team Size */}
      <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-[#1E293B] bg-[#0B1120]/90 p-4 backdrop-blur-md md:grid-cols-12 md:items-center">
        <div className="md:col-span-5">
          <label
            htmlFor="audit-industry-select"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#94A3B8]"
          >
            <Building2 className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
            <span>Industry Peer Benchmark</span>
          </label>
          <select
            id="audit-industry-select"
            value={industryId}
            onChange={(e) => onSelectIndustry(e.target.value as IndustryId)}
            className="h-10 w-full rounded-lg border border-[#1E293B] bg-[#0F172A] px-3 text-sm font-medium text-[#F8FAFC] transition-colors focus:border-[#06B6D4] focus:outline-none"
          >
            {INDUSTRY_OPTIONS.map((ind) => (
              <option key={ind.id} value={ind.id}>
                {ind.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-7">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#94A3B8]">
            <Users className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
            <span>Organization Headcount</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#1E293B] bg-[#0F172A] p-1 sm:grid-cols-4">
            {TEAM_SIZE_OPTIONS.map((size) => {
              const active = teamSizeId === size.id;
              return (
                <button
                  key={size.id}
                  type="button"
                  onClick={() => onSelectTeamSize(size.id)}
                  className={`rounded-md px-3 py-1.5 font-mono-tech text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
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
      </div>

      {/* Main Question Card */}
      <div className="rounded-xl border border-[#1E293B] bg-[#0B1120]/95 p-5 sm:p-8 backdrop-blur-md">
        {/* Progress Header */}
        <div className="mb-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <Layers className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
              <span className="font-medium text-[#F8FAFC]">{pillar.name}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#64748B]">Pillar {Math.floor(currentQuestionIndex / 2) + 1} of 4</span>
            </div>

            <div className="font-mono-tech text-xs text-[#94A3B8] tabular-nums">
              Question <span className="font-semibold text-[#F8FAFC]">{question.number}</span> of{' '}
              {DIAGNOSTIC_QUESTIONS.length} · {progressPercent}%
            </div>
          </div>

          {/* Segmented 8-step bar */}
          <div className="grid grid-cols-8 gap-1.5" role="progressbar" aria-valuenow={question.number} aria-valuemin={1} aria-valuemax={8}>
            {DIAGNOSTIC_QUESTIONS.map((q, idx) => {
              const isAnswered = answers[idx] !== null;
              const isCurrent = idx === currentQuestionIndex;
              const canJump = isAnswered || idx <= answers.findIndex((a) => a === null);

              return (
                <button
                  key={q.id}
                  type="button"
                  disabled={!canJump && !isAnswered}
                  onClick={() => canJump && onJumpToQuestion(idx)}
                  aria-label={`Go to question ${q.number}`}
                  className={`h-1.5 rounded-full transition-colors duration-150 ${
                    isCurrent
                      ? 'bg-[#06B6D4]'
                      : isAnswered
                      ? 'bg-[#6366F1] hover:bg-[#06B6D4] cursor-pointer'
                      : 'bg-[#1E293B] cursor-default'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Animated Question Body */}
        <AnimatePresence mode="wait">
          <motion.div
            key={question.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2 className="mb-6 font-display text-xl font-semibold leading-snug text-[#F8FAFC] sm:text-2xl [text-wrap:balance]">
              {question.prompt}
            </h2>

            <div className="grid grid-cols-1 gap-3">
              {question.choices.map((choice, idx) => {
                const isSelected =
                  pendingChoice === idx || (pendingChoice === null && currentSelected === idx);

                return (
                  <button
                    key={choice.label}
                    type="button"
                    onClick={() => handleChoose(idx)}
                    className={`group flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors duration-150 min-h-[64px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                      isSelected
                        ? 'border-[#06B6D4] bg-[#06B6D4]/10'
                        : 'border-[#1E293B] bg-[#0F172A]/80 hover:border-[#06B6D4]/60 hover:bg-[#0F172A]'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border font-mono-tech text-xs font-semibold tabular-nums transition-colors ${
                          isSelected
                            ? 'border-[#06B6D4] bg-[#06B6D4] text-[#060913]'
                            : 'border-[#334155] bg-[#0B1120] text-[#94A3B8] group-hover:border-[#06B6D4]/70 group-hover:text-[#F8FAFC]'
                        }`}
                      >
                        {isSelected ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                      </span>

                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-[#F8FAFC] sm:text-base">
                          {choice.label}
                        </div>
                        <p className="text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
                          {choice.description}
                        </p>
                      </div>
                    </div>

                    <ArrowRight
                      className={`mt-1 h-4 w-4 shrink-0 transition-transform duration-150 ${
                        isSelected
                          ? 'text-[#06B6D4] translate-x-0.5'
                          : 'text-[#475569] group-hover:text-[#06B6D4] group-hover:translate-x-0.5'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Footer Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E293B] pt-5">
          <button
            type="button"
            onClick={onBack}
            disabled={currentQuestionIndex === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#06B6D4] disabled:opacity-40 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>

          <p className="hidden sm:block font-mono-tech text-xs text-[#64748B]">
            Press <span className="text-[#94A3B8]">1–4</span> to select ·{' '}
            <span className="text-[#94A3B8]">Backspace</span> to revise
          </p>
        </div>
      </div>
    </section>
  );
}
