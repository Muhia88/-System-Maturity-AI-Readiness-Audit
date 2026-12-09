export type PillarId = 'data' | 'workflow' | 'security' | 'ai';

export type IndustryId = 'logistics' | 'fintech' | 'healthcare' | 'retail' | 'saas';

export type TeamSizeId = '10-50' | '51-250' | '251-1000' | '1000+';

export type PresetId = 'legacy' | 'midmarket' | 'cloud';

export interface AnswerChoice {
  label: string;
  description: string;
  points: 0 | 4 | 8 | 12.5;
}

export interface DiagnosticQuestion {
  id: string;
  number: number;
  pillarId: PillarId;
  prompt: string;
  choices: [AnswerChoice, AnswerChoice, AnswerChoice, AnswerChoice];
}

export interface PillarMeta {
  id: PillarId;
  name: string;
  shortName: string;
  description: string;
}

export interface BenchmarkPreset {
  id: PresetId;
  label: string;
  expectedScore: number;
  answers: [number, number, number, number, number, number, number, number];
  defaultIndustry: IndustryId;
  defaultTeamSize: TeamSizeId;
}

export interface IndustryProfile {
  id: IndustryId;
  label: string;
  medianBase: number;
  topQuartilePillar: Record<PillarId, number>;
}

export interface TeamSizeProfile {
  id: TeamSizeId;
  label: string;
  medianDelta: number;
  tqDelta: number;
}

export interface MaturityStage {
  stageNumber: 1 | 2 | 3 | 4;
  name: string;
  subtitle: string;
  min: number;
  max: number;
  accentHex: string;
  badgeClass: string;
  textClass: string;
}

export interface RemediationTemplate {
  pillarId: PillarId;
  initiativeTitle: string;
  technicalDeliverable: string;
  expectedImpact: string;
  infiniraCapability: string;
}

export const PILLARS: Record<PillarId, PillarMeta> = {
  data: {
    id: 'data',
    name: 'Data Silos & Integration',
    shortName: 'Data & Integration',
    description: 'Real-time synchronization and unified cross-system observability.',
  },
  workflow: {
    id: 'workflow',
    name: 'Workflow Latency & Automation',
    shortName: 'Workflow Automation',
    description: 'Autonomous exception handling and elimination of manual spreadsheets.',
  },
  security: {
    id: 'security',
    name: 'Security, Governance & Resilience',
    shortName: 'Security & Governance',
    description: 'Zero-trust RBAC, immutable audit trails, and self-healing failover.',
  },
  ai: {
    id: 'ai',
    name: 'AI & Autonomous Readiness',
    shortName: 'AI Readiness',
    description: 'Versioned APIs, semantic event streams, and governed AI agent execution.',
  },
};

export const PILLAR_ORDER: PillarId[] = ['data', 'workflow', 'security', 'ai'];

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'q1',
    number: 1,
    pillarId: 'data',
    prompt:
      'How does operational data move between your core tools (ERP, CRM, billing, inventory, and ops)?',
    choices: [
      {
        label: 'Manual CSV exports & copy-paste',
        description:
          'Teams export spreadsheets and manually re-key records between disconnected tools.',
        points: 0,
      },
      {
        label: 'Scheduled nightly batch scripts',
        description:
          'Cron jobs or brittle point-to-point webhooks sync data once every 12–24 hours.',
        points: 4,
      },
      {
        label: 'Managed iPaaS / scheduled API connectors',
        description:
          'Middleware syncs core tools every 5–15 minutes, though schema changes still break flows.',
        points: 8,
      },
      {
        label: 'Unified event-driven data fabric',
        description:
          'Real-time bi-directional event streams and canonical schemas keep every system synchronized.',
        points: 12.5,
      },
    ],
  },
  {
    id: 'q2',
    number: 2,
    pillarId: 'data',
    prompt:
      'What level of real-time visibility do leaders have across finance, operations, and customer systems?',
    choices: [
      {
        label: 'End-of-month rear-view reporting',
        description:
          'Leadership waits days or weeks for analysts to stitch department numbers together.',
        points: 0,
      },
      {
        label: 'Fragmented departmental dashboards',
        description:
          'Each department tracks its own metrics with conflicting definitions and stale sync timestamps.',
        points: 4,
      },
      {
        label: 'Centralized BI warehouse (daily refresh)',
        description:
          'Most metrics live in a shared warehouse, though intraday operational alerts remain blind.',
        points: 8,
      },
      {
        label: 'Live unified command center',
        description:
          'Cross-functional KPIs, unit economics, and operational health stream live from one source of truth.',
        points: 12.5,
      },
    ],
  },
  {
    id: 'q3',
    number: 3,
    pillarId: 'workflow',
    prompt:
      'How are operational exceptions, multi-step approvals, and cross-system reconciliations handled?',
    choices: [
      {
        label: 'Ad-hoc Slack threads & email chains',
        description:
          'Exceptions sit in inboxes until someone notices an escalation or missed SLA.',
        points: 0,
      },
      {
        label: 'Static ticket queues with manual triage',
        description:
          'Issues are logged in a tracker, but staff manually look up context across 3+ tabs to resolve them.',
        points: 4,
      },
      {
        label: 'Rule-based workflow triggers',
        description:
          'Standard approvals route automatically, while edge cases and three-way matches require manual work.',
        points: 8,
      },
      {
        label: 'Autonomous exception orchestration',
        description:
          'Automated state machines resolve routine variances, route enriched approvals, and log every action.',
        points: 12.5,
      },
    ],
  },
  {
    id: 'q4',
    number: 4,
    pillarId: 'workflow',
    prompt:
      'How dependent is your daily execution on manual spreadsheets, shadow databases, and CSV workarounds?',
    choices: [
      {
        label: 'Mission-critical shadow spreadsheets',
        description:
          'Core pricing, scheduling, payroll, or inventory logic runs inside fragile Excel or Sheets files.',
        points: 0,
      },
      {
        label: 'Heavy "glue" spreadsheets at handoffs',
        description:
          'Core software exists, but staff maintain manual sheets to bridge gaps between departments.',
        points: 4,
      },
      {
        label: 'Occasional ad-hoc analysis only',
        description:
          'Core workflows run in production software; spreadsheets are used mainly for edge-case modeling.',
        points: 8,
      },
      {
        label: 'Zero operational spreadsheet dependency',
        description:
          'End-to-end execution, validations, and handoffs happen natively inside unified software workflows.',
        points: 12.5,
      },
    ],
  },
  {
    id: 'q5',
    number: 5,
    pillarId: 'security',
    prompt:
      'How complete are your role-based access controls (RBAC), secrets management, and compliance audit trails?',
    choices: [
      {
        label: 'Shared logins & untracked changes',
        description:
          'Team members share admin credentials or lack centralized offboarding and activity logs.',
        points: 0,
      },
      {
        label: 'Per-app permissions without unified logs',
        description:
          'SSO covers some tools, but permission drift and fragmented logs make audits slow and manual.',
        points: 4,
      },
      {
        label: 'Centralized SSO/RBAC with partial lineage',
        description:
          'Identity is centrally managed, though fine-grained field permissions and audit exports have gaps.',
        points: 8,
      },
      {
        label: 'Zero-trust RBAC & immutable audit ledger',
        description:
          'Least-privilege policies, automated provisioning/revocation, and complete audit trails span all systems.',
        points: 12.5,
      },
    ],
  },
  {
    id: 'q6',
    number: 6,
    pillarId: 'security',
    prompt:
      'How resilient is your architecture to vendor outages, traffic spikes, and production deployments?',
    choices: [
      {
        label: 'Single points of failure & manual hotfixes',
        description:
          'One integration or server outage halts operations; deployments happen manually off-hours.',
        points: 0,
      },
      {
        label: 'Basic backups with reactive firefighting',
        description:
          'Nightly backups exist, but recovery takes hours and failed jobs are surfaced by customer complaints.',
        points: 4,
      },
      {
        label: 'CI/CD pipelines & health monitoring',
        description:
          'Automated tests and alerts exist, though partial degradation still requires manual rollback or replay.',
        points: 8,
      },
      {
        label: 'Self-healing failover & zero-downtime releases',
        description:
          'Dead-letter queues, idempotent retries, canary rollbacks, and multi-zone resilience protect uptime.',
        points: 12.5,
      },
    ],
  },
  {
    id: 'q7',
    number: 7,
    pillarId: 'ai',
    prompt:
      'Do you have clean, documented APIs and structured event streams ready for AI agents and orchestration?',
    choices: [
      {
        label: 'Legacy monoliths or undocumented endpoints',
        description:
          'Critical business data is trapped behind UI-only legacy software or undocumented schemas.',
        points: 0,
      },
      {
        label: 'Inconsistent REST endpoints & dirty data',
        description:
          'Some APIs exist, but missing documentation, duplicate entities, and rate limits block automation.',
        points: 4,
      },
      {
        label: 'Documented REST/GraphQL APIs on core tools',
        description:
          'Key domains expose clean APIs, though real-time event streams and semantic context layers lag.',
        points: 8,
      },
      {
        label: 'AI-ready API contracts & semantic event bus',
        description:
          'Versioned schemas, normalized entities, and low-latency event streams let agents read and act safely.',
        points: 12.5,
      },
    ],
  },
  {
    id: 'q8',
    number: 8,
    pillarId: 'ai',
    prompt:
      'What is your current production maturity with AI agents, intelligent routing, and automated decisioning?',
    choices: [
      {
        label: 'None or unmanaged consumer chat usage',
        description:
          'Staff paste sensitive data into external chatbots with zero enterprise integration or guardrails.',
        points: 0,
      },
      {
        label: 'Isolated pilots & prompt experiments',
        description:
          'A few teams test standalone AI tools, but nothing connects to live internal data or production flows.',
        points: 4,
      },
      {
        label: 'Human-in-the-loop copilots on single tasks',
        description:
          'AI assists with drafting, summarization, or support triage inside one tool without cross-system action.',
        points: 8,
      },
      {
        label: 'Governed AI agents in production workflows',
        description:
          'Guardrailed agents execute multi-step triage, forecasting, and autonomous actions with human override.',
        points: 12.5,
      },
    ],
  },
];

export const BENCHMARK_PRESETS: BenchmarkPreset[] = [
  {
    id: 'legacy',
    label: 'Fragmented Legacy Org',
    expectedScore: 28,
    answers: [1, 1, 1, 0, 2, 1, 1, 0],
    defaultIndustry: 'logistics',
    defaultTeamSize: '251-1000',
  },
  {
    id: 'midmarket',
    label: 'Scaling Mid-Market',
    expectedScore: 54,
    answers: [3, 1, 3, 1, 3, 2, 0, 0],
    defaultIndustry: 'fintech',
    defaultTeamSize: '51-250',
  },
  {
    id: 'cloud',
    label: 'Modern Cloud-Native',
    expectedScore: 86,
    answers: [3, 3, 3, 2, 3, 2, 3, 2],
    defaultIndustry: 'saas',
    defaultTeamSize: '51-250',
  },
];

export const INDUSTRY_PROFILES: Record<IndustryId, IndustryProfile> = {
  logistics: {
    id: 'logistics',
    label: 'Logistics & Supply Chain',
    medianBase: 44,
    topQuartilePillar: { data: 20, workflow: 21, security: 19, ai: 17 },
  },
  fintech: {
    id: 'fintech',
    label: 'Financial Services',
    medianBase: 51,
    topQuartilePillar: { data: 22, workflow: 20, security: 24, ai: 19 },
  },
  healthcare: {
    id: 'healthcare',
    label: 'Healthcare Ops',
    medianBase: 42,
    topQuartilePillar: { data: 19, workflow: 18, security: 23, ai: 16 },
  },
  retail: {
    id: 'retail',
    label: 'Multi-Branch Retail',
    medianBase: 46,
    topQuartilePillar: { data: 20, workflow: 20, security: 18, ai: 17 },
  },
  saas: {
    id: 'saas',
    label: 'B2B SaaS/Tech',
    medianBase: 58,
    topQuartilePillar: { data: 23, workflow: 22, security: 22, ai: 22 },
  },
};

export const INDUSTRY_OPTIONS: IndustryProfile[] = [
  INDUSTRY_PROFILES.logistics,
  INDUSTRY_PROFILES.fintech,
  INDUSTRY_PROFILES.healthcare,
  INDUSTRY_PROFILES.retail,
  INDUSTRY_PROFILES.saas,
];

export const TEAM_SIZE_PROFILES: Record<TeamSizeId, TeamSizeProfile> = {
  '10-50': { id: '10-50', label: '10–50', medianDelta: -3, tqDelta: -1 },
  '51-250': { id: '51-250', label: '51–250', medianDelta: 0, tqDelta: 0 },
  '251-1000': { id: '251-1000', label: '251–1,000', medianDelta: 3, tqDelta: 1 },
  '1000+': { id: '1000+', label: '1,000+', medianDelta: 6, tqDelta: 2 },
};

export const TEAM_SIZE_OPTIONS: TeamSizeProfile[] = [
  TEAM_SIZE_PROFILES['10-50'],
  TEAM_SIZE_PROFILES['51-250'],
  TEAM_SIZE_PROFILES['251-1000'],
  TEAM_SIZE_PROFILES['1000+'],
];

export const MATURITY_STAGES: MaturityStage[] = [
  {
    stageNumber: 1,
    name: 'Stage 1 — Siloed & Reactive',
    subtitle: 'High operational drag; manual handoffs bottleneck growth',
    min: 0,
    max: 34,
    accentHex: '#EF4444',
    badgeClass: 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]',
    textClass: 'text-[#EF4444]',
  },
  {
    stageNumber: 2,
    name: 'Stage 2 — Patchwork Integration',
    subtitle: 'Brittle point-to-point syncs; stalled before AI readiness',
    min: 35,
    max: 59,
    accentHex: '#F59E0B',
    badgeClass: 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FCD34D]',
    textClass: 'text-[#F59E0B]',
  },
  {
    stageNumber: 3,
    name: 'Stage 3 — Unified & Event-Driven',
    subtitle: 'Strong core infrastructure; primed for autonomous workflows',
    min: 60,
    max: 84,
    accentHex: '#06B6D4',
    badgeClass: 'border-[#06B6D4]/40 bg-[#06B6D4]/10 text-[#67E8F9]',
    textClass: 'text-[#06B6D4]',
  },
  {
    stageNumber: 4,
    name: 'Stage 4 — Infinite Era Autonomous',
    subtitle: 'Self-healing, AI-native enterprise architecture',
    min: 85,
    max: 100,
    accentHex: '#10B981',
    badgeClass: 'border-[#10B981]/40 bg-[#10B981]/10 text-[#6EE7B7]',
    textClass: 'text-[#10B981]',
  },
];

export const REMEDIATION_CATALOG: Record<PillarId, RemediationTemplate> = {
  data: {
    pillarId: 'data',
    initiativeTitle: 'Deploy Unified Event Bus & Canonical Data Layer',
    technicalDeliverable:
      'Replace CSV/batch syncs with bi-directional CDC connectors, schema registry, and real-time operational warehouse streaming across ERP, CRM, and billing.',
    expectedImpact: '68% faster cross-system reconciliation',
    infiniraCapability: 'Infinira Core Fabric & Event Mesh',
  },
  workflow: {
    pillarId: 'workflow',
    initiativeTitle: 'Eliminate Shadow Spreadsheets with State-Machine Orchestration',
    technicalDeliverable:
      'Migrate manual approvals, exception triage, and three-way matching into deterministic workflow engines with one-click Slack/Teams escalation.',
    expectedImpact: '55% reduction in operational cycle time',
    infiniraCapability: 'Infinira Autonomous Workflow Engine',
  },
  security: {
    pillarId: 'security',
    initiativeTitle: 'Enforce Zero-Trust RBAC & Self-Healing Failover',
    technicalDeliverable:
      'Consolidate SSO/SCIM role policies, immutable audit logging, dead-letter queue replay, and automated canary deployment guardrails.',
    expectedImpact: '80% faster audit readiness & 99.95% pipeline uptime',
    infiniraCapability: 'Infinira Governance & Resilience Control Plane',
  },
  ai: {
    pillarId: 'ai',
    initiativeTitle: 'Launch Guardrailed AI Agents on Clean Internal APIs',
    technicalDeliverable:
      'Expose versioned domain APIs and semantic retrieval indexes to deploy production triage, forecasting, and autonomous resolution agents with human override.',
    expectedImpact: '3.4x faster exception resolution capacity',
    infiniraCapability: 'Infinira Neural Agent Runtime',
  },
};
