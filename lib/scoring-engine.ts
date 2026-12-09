import {
  BENCHMARK_PRESETS,
  DIAGNOSTIC_QUESTIONS,
  INDUSTRY_PROFILES,
  IndustryId,
  MATURITY_STAGES,
  MaturityStage,
  PILLARS,
  PILLAR_ORDER,
  PillarId,
  PresetId,
  REMEDIATION_CATALOG,
  RemediationTemplate,
  TEAM_SIZE_PROFILES,
  TeamSizeId,
} from './audit-data';

export interface PillarScoreSummary {
  pillarId: PillarId;
  name: string;
  shortName: string;
  score: number;
  topQuartile: number;
  gap25: number;
  gapIndexPts: number;
}

export interface RoadmapPhaseItem {
  phaseIndex: 1 | 2 | 3;
  timeframe: 'Days 1–30' | 'Days 31–60' | 'Days 61–90';
  phaseLabel: 'Stabilize & Unblock' | 'Automate & Harden' | 'Innervate & Scale';
  pillarId: PillarId;
  pillarName: string;
  currentScore: number;
  targetScore: number;
  template: RemediationTemplate;
}

export interface AuditResult {
  answers: number[];
  rawTotal: number;
  overallScore: number;
  stage: MaturityStage;
  industryId: IndustryId;
  industryLabel: string;
  teamSizeId: TeamSizeId;
  teamSizeLabel: string;
  peerPercentile: number;
  effectiveMedian: number;
  pillarSummaries: PillarScoreSummary[];
  weakestPillar: PillarScoreSummary;
  largestGapPillar: PillarScoreSummary;
  comparativeNarrative: string;
  roadmap: [RoadmapPhaseItem, RoadmapPhaseItem, RoadmapPhaseItem];
}

export function roundHalfToEven(n: number): number {
  const floor = Math.floor(n);
  const diff = n - floor;
  if (Math.abs(diff - 0.5) < 1e-9) {
    return floor % 2 === 0 ? floor : floor + 1;
  }
  return Math.round(n);
}

export function formatScoreValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function getMaturityStage(score: number): MaturityStage {
  const match = MATURITY_STAGES.find((stage) => score >= stage.min && score <= stage.max);
  return match ?? MATURITY_STAGES[0];
}

export function computeAuditResult(
  answers: number[],
  industryId: IndustryId,
  teamSizeId: TeamSizeId
): AuditResult {
  const industry = INDUSTRY_PROFILES[industryId] ?? INDUSTRY_PROFILES.fintech;
  const teamSize = TEAM_SIZE_PROFILES[teamSizeId] ?? TEAM_SIZE_PROFILES['51-250'];

  const pillarTotals: Record<PillarId, number> = {
    data: 0,
    workflow: 0,
    security: 0,
    ai: 0,
  };

  DIAGNOSTIC_QUESTIONS.forEach((question, index) => {
    const selectedIndex = answers[index];
    const choice =
      typeof selectedIndex === 'number' && selectedIndex >= 0 && selectedIndex <= 3
        ? question.choices[selectedIndex]
        : null;
    if (choice) {
      pillarTotals[question.pillarId] += choice.points;
    }
  });

  const rawTotal =
    pillarTotals.data + pillarTotals.workflow + pillarTotals.security + pillarTotals.ai;
  const overallScore = roundHalfToEven(rawTotal);
  const stage = getMaturityStage(overallScore);

  const pillarSummaries: PillarScoreSummary[] = PILLAR_ORDER.map((pillarId) => {
    const meta = PILLARS[pillarId];
    const score = pillarTotals[pillarId];
    const topQuartile = Math.min(
      25,
      Math.max(12, industry.topQuartilePillar[pillarId] + teamSize.tqDelta)
    );
    const gap25 = Math.max(0, Number((topQuartile - score).toFixed(1)));
    const gapIndexPts = Math.round(gap25 * 4);

    return {
      pillarId,
      name: meta.name,
      shortName: meta.shortName,
      score,
      topQuartile,
      gap25,
      gapIndexPts,
    };
  });

  const effectiveMedian = industry.medianBase + teamSize.medianDelta;
  const rawPercentile = 100 / (1 + Math.exp(-(overallScore - effectiveMedian) / 11.5));
  const peerPercentile = Math.max(5, Math.min(99, Math.round(rawPercentile)));

  const sortedByGapDesc = [...pillarSummaries].sort((a, b) => {
    if (b.gapIndexPts !== a.gapIndexPts) return b.gapIndexPts - a.gapIndexPts;
    if (a.score !== b.score) return a.score - b.score;
    return PILLAR_ORDER.indexOf(a.pillarId) - PILLAR_ORDER.indexOf(b.pillarId);
  });

  const sortedByLowestScore = [...pillarSummaries].sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    if (b.gapIndexPts !== a.gapIndexPts) return b.gapIndexPts - a.gapIndexPts;
    return PILLAR_ORDER.indexOf(a.pillarId) - PILLAR_ORDER.indexOf(b.pillarId);
  });

  const largestGapPillar = sortedByGapDesc[0];
  const weakestPillar = sortedByLowestScore[0];

  const comparativeNarrative =
    largestGapPillar.gapIndexPts > 0
      ? `Your architecture outscores ${peerPercentile}% of peer organizations in ${industry.label} (${teamSize.label} employees), but trails top-quartile leaders by ${largestGapPillar.gapIndexPts} points in ${largestGapPillar.shortName}.`
      : `Your architecture outscores ${peerPercentile}% of peer organizations in ${industry.label} (${teamSize.label} employees) and meets or exceeds top-quartile benchmarks across all four pillars.`;

  // Sort ascending by (userScore - topQuartile), then lowest raw score for 30/60/90 ranking
  const rankedForRoadmap = [...pillarSummaries].sort((a, b) => {
    const deltaA = a.score - a.topQuartile;
    const deltaB = b.score - b.topQuartile;
    if (deltaA !== deltaB) return deltaA - deltaB;
    if (a.score !== b.score) return a.score - b.score;
    return PILLAR_ORDER.indexOf(a.pillarId) - PILLAR_ORDER.indexOf(b.pillarId);
  });

  const phaseMeta: Array<{
    phaseIndex: 1 | 2 | 3;
    timeframe: 'Days 1–30' | 'Days 31–60' | 'Days 61–90';
    phaseLabel: 'Stabilize & Unblock' | 'Automate & Harden' | 'Innervate & Scale';
  }> = [
    { phaseIndex: 1, timeframe: 'Days 1–30', phaseLabel: 'Stabilize & Unblock' },
    { phaseIndex: 2, timeframe: 'Days 31–60', phaseLabel: 'Automate & Harden' },
    { phaseIndex: 3, timeframe: 'Days 61–90', phaseLabel: 'Innervate & Scale' },
  ];

  const roadmap = phaseMeta.map((meta, idx) => {
    const pillar = rankedForRoadmap[idx];
    return {
      ...meta,
      pillarId: pillar.pillarId,
      pillarName: pillar.name,
      currentScore: pillar.score,
      targetScore: pillar.topQuartile,
      template: REMEDIATION_CATALOG[pillar.pillarId],
    };
  }) as [RoadmapPhaseItem, RoadmapPhaseItem, RoadmapPhaseItem];

  return {
    answers,
    rawTotal,
    overallScore,
    stage,
    industryId: industry.id,
    industryLabel: industry.label,
    teamSizeId: teamSize.id,
    teamSizeLabel: teamSize.label,
    peerPercentile,
    effectiveMedian,
    pillarSummaries,
    weakestPillar,
    largestGapPillar,
    comparativeNarrative,
    roadmap,
  };
}

export interface ParsedAuditQuery {
  answers: number[] | null;
  industryId: IndustryId;
  teamSizeId: TeamSizeId;
  presetId: PresetId | null;
}

export function parseAuditQueryParams(searchParams: URLSearchParams): ParsedAuditQuery {
  const indParam = searchParams.get('ind') as IndustryId | null;
  const sizeParam = searchParams.get('size') as TeamSizeId | null;
  const presetParam = searchParams.get('preset') as PresetId | null;
  const aParam = searchParams.get('a');

  const industryId: IndustryId =
    indParam && indParam in INDUSTRY_PROFILES ? indParam : 'fintech';
  const teamSizeId: TeamSizeId =
    sizeParam && sizeParam in TEAM_SIZE_PROFILES ? sizeParam : '51-250';

  if (aParam) {
    const parts = aParam.split(',').map((val) => Number(val.trim()));
    if (
      parts.length === 8 &&
      parts.every((num) => Number.isInteger(num) && num >= 0 && num <= 3)
    ) {
      return {
        answers: parts,
        industryId,
        teamSizeId,
        presetId: null,
      };
    }
  }

  if (presetParam) {
    const preset = BENCHMARK_PRESETS.find((p) => p.id === presetParam);
    if (preset) {
      return {
        answers: [...preset.answers],
        industryId: indParam && indParam in INDUSTRY_PROFILES ? indParam : preset.defaultIndustry,
        teamSizeId:
          sizeParam && sizeParam in TEAM_SIZE_PROFILES ? sizeParam : preset.defaultTeamSize,
        presetId: preset.id,
      };
    }
  }

  return {
    answers: null,
    industryId,
    teamSizeId,
    presetId: null,
  };
}

export function buildAuditQueryString(
  answers: (number | null)[],
  industryId: IndustryId,
  teamSizeId: TeamSizeId
): string {
  const params = new URLSearchParams();
  const isComplete =
    answers.length === 8 &&
    answers.every((val): val is number => typeof val === 'number' && val >= 0 && val <= 3);

  if (isComplete) {
    params.set('a', answers.join(','));
  }
  params.set('ind', industryId);
  params.set('size', teamSizeId);
  return `?${params.toString()}`;
}
