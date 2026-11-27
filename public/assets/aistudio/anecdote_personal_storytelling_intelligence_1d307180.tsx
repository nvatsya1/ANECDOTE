import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  LayoutDashboard,
  Archive,
  Sparkles,
  Mic,
  Network,
  Target,
  Settings,
  Plus,
  Search,
  ArrowRight,
  Check,
  X,
  Edit3,
  Trash2,
  Copy,
  RefreshCw,
  Save,
  Clock,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Menu,
  Download,
  RotateCcw,
  FileText,
  Wand2,
  BookOpen,
  Award,
  Layers,
  Play,
  Pause,
  SlidersHorizontal,
  Info,
  History,
  Compass,
  Lightbulb,
  ShieldCheck,
  HelpCircle,
  Briefcase,
  Calendar,
  Loader2,
} from 'lucide-react';

/* ============================================================================
 * 1. CONSTANTS, DESIGN TOKENS & INITIAL COMPETENCY TAXONOMY
 * ============================================================================ */

const EXPERIENCE_CATEGORIES = [
  'Internship',
  'Academic Project',
  'Leadership',
  'Research',
  'Team Collaboration',
  'Work',
  'Personal',
];

const ANSWER_FORMATS = [
  { id: 'STAR', label: 'STAR', desc: 'Situation, Task, Action, Result' },
  { id: 'CAR', label: 'CAR', desc: 'Context, Action, Result' },
  { id: 'Conversational', label: 'Conversational', desc: 'Natural, fluid storytelling' },
  { id: 'Executive', label: 'Executive', desc: 'Concise, impact-oriented' },
];

const ANSWER_LENGTHS = [
  { id: 'Short', label: 'Short', duration: '30–45 sec', words: '80–120 words' },
  { id: 'Standard', label: 'Standard', duration: '60–90 sec', words: '150–230 words' },
  { id: 'Extended', label: 'Extended', duration: '2–3 min', words: '300–420 words' },
];

const INITIAL_COMPETENCIES = [
  { id: 'comp-leadership', name: 'Leadership', category: 'People & Influence', description: 'Guiding groups, setting direction, and rallying peers toward shared outcomes.' },
  { id: 'comp-analytical', name: 'Analytical Thinking', category: 'Cognition', description: 'Breaking down complex systems, diagnosing root causes, and reasoning from evidence.' },
  { id: 'comp-problem-solving', name: 'Problem Solving', category: 'Cognition', description: 'Designing practical solutions under constraints and ambiguity.' },
  { id: 'comp-communication', name: 'Communication', category: 'People & Influence', description: 'Conveying ideas clearly across technical and non-technical audiences.' },
  { id: 'comp-collaboration', name: 'Collaboration', category: 'People & Influence', description: 'Working effectively across roles and perspectives to achieve shared goals.' },
  { id: 'comp-initiative', name: 'Initiative', category: 'Execution', description: 'Identifying gaps proactively and acting without waiting to be asked.' },
  { id: 'comp-ownership', name: 'Ownership', category: 'Execution', description: 'Taking end-to-end accountability for outcomes, including setbacks.' },
  { id: 'comp-resilience', name: 'Resilience', category: 'Self-Management', description: 'Maintaining composure and momentum when plans break or pressure rises.' },
  { id: 'comp-adaptability', name: 'Adaptability', category: 'Self-Management', description: 'Adjusting approach smoothly when requirements, scope, or context shift.' },
  { id: 'comp-technical', name: 'Technical Ability', category: 'Craft', description: 'Applying specialized engineering, research, or domain methods effectively.' },
  { id: 'comp-detail', name: 'Attention to Detail', category: 'Craft', description: 'Catching subtle edge cases, ensuring accuracy, and maintaining high craft.' },
  { id: 'comp-decision', name: 'Decision Making', category: 'Cognition', description: 'Weighing trade-offs and committing to reasoned choices with incomplete data.' },
  { id: 'comp-conflict', name: 'Conflict Resolution', category: 'People & Influence', description: 'Navigating disagreements constructively to align stakeholders.' },
  { id: 'comp-creativity', name: 'Creativity', category: 'Cognition', description: 'Generating original approaches when conventional paths fall short.' },
  { id: 'comp-time', name: 'Time Management', category: 'Execution', description: 'Prioritizing ruthlessly and delivering against tight deadlines.' },
];

const SAMPLE_QUESTIONS = [
  'Tell me about a time you had to make a difficult technical or product trade-off.',
  'Describe a situation where a team project went off track and how you responded.',
  'Tell me about a time you resolved a disagreement among teammates or stakeholders.',
  'Share an example of when you took ownership of an ambiguous problem.',
  'Tell me about a time you had to learn something quickly under a tight deadline.',
];

const INDUSTRY_OPTIONS = [
  'Software Engineering',
  'Product Management',
  'Data Science & AI',
  'Consulting',
  'Finance & Strategy',
  'Design & Research',
  'Operations & Leadership',
];

const GOAL_OPTIONS = [
  'Prepare for upcoming behavioral interviews',
  'Organize past internships and projects',
  'Identify my strongest competencies and gaps',
  'Articulate impact without sounding rehearsed',
];

/* ============================================================================
 * 2. COMPLETENESS ENGINE (TRANSPARENT, NEVER ARBITRARY)
 * ============================================================================ */

function calculateCompleteness(exp) {
  const checks = [
    { key: 'basics', label: 'Role & Organization', filled: Boolean(exp.organization?.trim() || exp.role?.trim()), weight: 10 },
    { key: 'situation', label: 'Situation & Context', filled: Boolean(exp.situation?.trim() && exp.situation.trim().length > 20), weight: 15 },
    { key: 'challenge', label: 'Challenge / Problem', filled: Boolean(exp.challenge?.trim() && exp.challenge.trim().length > 15), weight: 15 },
    { key: 'task', label: 'Responsibilities / Task', filled: Boolean(exp.task?.trim() && exp.task.trim().length > 15), weight: 10 },
    { key: 'actions', label: 'Specific Actions Taken', filled: Boolean(exp.actions?.trim() && exp.actions.trim().length > 30), weight: 20 },
    { key: 'decisions', label: 'Decisions & Trade-offs', filled: Boolean(exp.decisions?.trim() && exp.decisions.trim().length > 15), weight: 10 },
    { key: 'results', label: 'Results & Impact', filled: Boolean(exp.results?.trim() && exp.results.trim().length > 20), weight: 12 },
    { key: 'lessons', label: 'Lessons Learned', filled: Boolean(exp.lessons?.trim() && exp.lessons.trim().length > 15), weight: 8 },
  ];

  let score = 0;
  const presentFields = [];
  const missingFields = [];

  for (const c of checks) {
    if (c.filled) {
      score += c.weight;
      presentFields.push(c.label);
    } else {
      missingFields.push(c.label);
    }
  }

  let status = 'Needs Detail';
  if (score >= 80) status = 'Complete';
  else if (score >= 50) status = 'Developing';

  return { score, presentFields, missingFields, status };
}

/* ============================================================================
 * 3. PRELOADED SAMPLE DATA (CLEARLY MARKED AS SAMPLE)
 * ============================================================================ */

function createDemoData() {
  const now = new Date();
  const daysAgo = (d) => new Date(now.getTime() - d * 86400000).toISOString();

  const rawExperiences = [
    {
      id: 'exp-sample-1',
      title: 'Checkout Latency Optimization & Telemetry Overhaul',
      organization: 'Northstar Commerce',
      role: 'Product Engineering Intern',
      category: 'Internship',
      startDate: 'Jun 2025',
      endDate: 'Aug 2025',
      rawDescription:
        'During my summer internship on the checkout platform team, mobile cart submission latency had crept up over several releases. I profiled the API waterfall, consolidated three redundant validation calls, and built a lightweight telemetry dashboard for the team.',
      situation:
        'Northstar Commerce was preparing for its back-to-school traffic peak when mobile checkout load times began creeping above 2.8 seconds, triggering noticeable drop-off on mid-tier Android devices.',
      challenge:
        'The checkout service spanned three legacy microservices with no unified request tracing, so engineers disagreed on whether the bottleneck was database locking, client rendering, or third-party tax calculation.',
      task:
        'I was asked to investigate the checkout request path, identify the primary latency drivers, and propose a low-risk mitigation before the August traffic surge.',
      actions:
        'I instrumented distributed trace spans across the checkout gateway, analyzed two weeks of anonymized p95 latency logs, and discovered three sequential inventory and promo-code calls that could safely run in parallel. I drafted a concise RFC, refactored the orchestration layer behind a feature flag, and paired with QA to validate fallback behavior under simulated timeout spikes.',
      decisions:
        'I chose to parallelize read-only validation calls and cache static tax region tables for 10 minutes rather than rewriting the legacy promo service, avoiding a risky schema migration two weeks before peak season.',
      obstacles:
        'An undocumented rate limit on the legacy inventory endpoint initially caused burst errors in staging; I introduced request coalescing and backoff to eliminate the spike.',
      results:
        'Median mobile checkout API latency dropped from 2.8s to 1.4s and p95 fell by 38% across the 25% canary rollout, which was promoted to 100% of production traffic before peak week with zero Sev-1 incidents.',
      lessons:
        'Measuring end-to-end user latency before debating architectural theories aligns teams quickly, and incremental behind-a-flag changes build trust faster than ambitious rewrites.',
      skills: ['TypeScript', 'Distributed Tracing', 'Performance Profiling', 'RFC Writing', 'API Design'],
      tags: ['Backend', 'Performance', 'High-Impact'],
      aiSummary:
        'Diagnosed and resolved a mobile checkout latency bottleneck at Northstar Commerce by adding trace visibility and parallelizing validation calls, reducing median latency by 50% ahead of peak traffic.',
      isSample: true,
      aiAnalysis: null,
      createdAt: daysAgo(12),
      updatedAt: daysAgo(2),
    },
    {
      id: 'exp-sample-2',
      title: 'Fault-Tolerant Key-Value Store Capstone',
      organization: 'State University — CS 4410',
      role: 'Systems Lead (4-Person Team)',
      category: 'Academic Project',
      startDate: 'Jan 2025',
      endDate: 'May 2025',
      rawDescription:
        'Built a Raft-inspired replicated key-value store in Go for my senior distributed systems capstone. I owned the leader election and log compaction modules and designed our chaos testing harness.',
      situation:
        'For our senior distributed systems capstone, our four-person team had 12 weeks to design and implement a fault-tolerant, replicated key-value store capable of surviving network partitions.',
      challenge:
        'Halfway through the semester, our Raft consensus implementation suffered from split-vote livelocks under packet loss, and teammates were blocked because we had no deterministic way to reproduce race conditions.',
      task:
        'As systems lead for consensus and testing, I needed to stabilize leader election and build a repeatable fault-injection suite so the whole team could debug reliably.',
      actions:
        'I audited our election timeout randomization, fixed a subtle term-update bug when followers received stale AppendEntries RPCs, and wrote a deterministic network simulator that injected delays, drops, and partition heals with seeded RNG.',
      decisions:
        'We prioritized deterministic simulation testing over building a flashy web admin UI so we could guarantee linearizability under the course grading harness.',
      obstacles:
        'Two teammates initially struggled with Go concurrency primitives, so I hosted a 90-minute walkthrough on channel patterns and race-detector workflows.',
      results:
        'The cluster passed all partition and crash-recovery grading tests on the first final evaluation. (Note: exact throughput benchmarks not yet recorded.)',
      lessons:
        'Investing early in deterministic reproduction tools saves far more engineering hours than ad-hoc log inspection.',
      skills: ['Go', 'Distributed Systems', 'Consensus Algorithms', 'Debugging', 'Technical Mentorship'],
      tags: ['Systems', 'Capstone', 'Testing'],
      aiSummary:
        'Stabilized a replicated key-value store capstone by fixing Raft election edge cases and creating a deterministic fault-injection harness.',
      isSample: true,
      aiAnalysis: null,
      createdAt: daysAgo(10),
      updatedAt: daysAgo(4),
    },
    {
      id: 'exp-sample-3',
      title: 'Rebuilding Cross-Subteam Alignment in Robotics Club',
      organization: 'University Autonomous Robotics Collective',
      role: 'Vice President of Operations',
      category: 'Leadership',
      startDate: 'Sep 2024',
      endDate: 'Apr 2025',
      rawDescription:
        'Served as VP of a 45-member student robotics organization. Mediated a major integration deadlock between mechanical and software subteams six weeks before regional qualifiers and restructured our weekly integration milestones.',
      situation:
        'Six weeks before regional robotics qualifiers, our 45-member club was behind schedule and friction had escalated between the mechanical and perception software subteams over repeated chassis mounting changes.',
      challenge:
        'Mechanical engineers felt software was making last-minute sensor requests, while software engineers felt mechanical changes broke calibration without warning. Attendance at weekly meetings had started slipping.',
      task:
        'As VP of Operations, I needed to resolve the conflict, establish a clear integration contract, and keep both subteams motivated through competition deadlines.',
      actions:
        'I held separate listening sessions with both subteam leads to surface root frustrations without finger-pointing, then facilitated a joint interface-freeze workshop. Together we created a shared hardware-software spec sheet, moved to twice-weekly 20-minute physical integration standups, and instituted a 48-hour notice rule for CAD changes affecting sensor mounts.',
      decisions:
        'I pushed to freeze the primary chassis geometry two weeks earlier than mechanical preferred, trading minor weight savings for guaranteed software calibration time.',
      obstacles:
        'The mechanical lead initially saw the design freeze as favoring software; framing it around our shared qualification scoring rubric shifted the conversation from subteam turf to overall rover reliability.',
      results:
        'Integration defects dropped sharply in the final month, member retention stayed above 90% through finals, and our rover completed all autonomous navigation checkpoints at regionals—our best finish in three years.',
      lessons:
        'Most cross-functional friction stems from missing interface contracts rather than bad intent; structured listening before proposing process changes earns buy-in.',
      skills: ['Stakeholder Alignment', 'Conflict Mediation', 'Project Planning', 'Cross-Functional Leadership'],
      tags: ['Leadership', 'Conflict', 'Operations'],
      aiSummary:
        'Resolved a critical mechanical-software integration deadlock in a 45-member robotics club by instituting interface freezes and joint standups, leading to the team’s strongest regional finish in three years.',
      isSample: true,
      aiAnalysis: null,
      createdAt: daysAgo(9),
      updatedAt: daysAgo(3),
    },
    {
      id: 'exp-sample-4',
      title: 'Clinical Note Entity Extraction Benchmark',
      organization: 'Applied Language Processing Lab',
      role: 'Undergraduate Research Assistant',
      category: 'Research',
      startDate: 'Sep 2024',
      endDate: 'Dec 2024',
      rawDescription:
        'Assisted a PhD candidate in benchmarking small open-weight language models on de-identified clinical note entity extraction. Cleaned annotation discrepancies and built the evaluation pipeline.',
      situation:
        'Our NLP lab was evaluating whether compact fine-tuned models could match larger proprietary models on extracting medication dosages from de-identified clinical notes.',
      challenge:
        'Early evaluation scripts produced noisy F1 scores because two annotators had labeled nested dosage units inconsistently across 1,200 records.',
      task:
        'I was responsible for auditing the dataset inconsistencies and standardizing the evaluation pipeline.',
      actions:
        'I wrote Python validation scripts to flag overlapping entity spans, documented 14 recurring edge cases for our faculty advisor, and rebuilt the scoring script with exact and partial span-match metrics.',
      decisions: '',
      obstacles:
        'Limited GPU allocation on the university cluster forced us to batch overnight runs carefully.',
      results:
        'The cleaned benchmark revealed a 6-point F1 gap that had previously been masked by label noise, and my preprocessing pipeline was adopted as the lab’s baseline for a workshop paper submission.',
      lessons: '',
      skills: ['Python', 'Data Cleaning', 'NLP Evaluation', 'Research Rigor'],
      tags: ['Research', 'AI/ML', 'Data Quality'],
      aiSummary:
        'Audited and standardized a 1,200-record clinical NLP benchmark, uncovering hidden evaluation noise and establishing a reusable lab preprocessing pipeline.',
      isSample: true,
      aiAnalysis: null,
      createdAt: daysAgo(7),
      updatedAt: daysAgo(5),
    },
    {
      id: 'exp-sample-5',
      title: 'Civic Transit Accessibility Hackathon Pivot',
      organization: 'Metro CivicHack 2025',
      role: 'Frontend & Product Coordinator',
      category: 'Team Collaboration',
      startDate: 'Feb 2025',
      endDate: 'Feb 2025',
      rawDescription:
        'Built a real-time wheelchair-accessible transit routing prototype in 36 hours. Halfway through the weekend, the municipal GTFS elevator-outage feed went down and we had to pivot our architecture on Saturday night.',
      situation:
        'During a 36-hour civic hackathon, our team of four set out to build a live wheelchair-accessible subway routing app.',
      challenge:
        'At 11 PM on Saturday, the city’s live elevator-outage API went offline, threatening to break our entire demo.',
      task: '',
      actions:
        'I coordinated a quick team reset, mocked a realistic fallback outage layer using archived municipal CSV logs, and added a crowd-sourced station-status reporting flow so the demo remained genuinely useful.',
      decisions: '',
      obstacles: '',
      results:
        'We delivered a working prototype on time and won the Accessibility Track honorable mention.',
      lessons: '',
      skills: ['Rapid Prototyping', 'React', 'Crisis Adaptation'],
      tags: ['Hackathon', 'Pivot', 'Draft'],
      aiSummary: '',
      isSample: true,
      aiAnalysis: null,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
    },
  ];

  const experiences = rawExperiences.map((e) => ({
    ...e,
    completeness: calculateCompleteness(e),
  }));

  const competencies = INITIAL_COMPETENCIES.map((c) => {
    const links = [];
    if (c.id === 'comp-analytical') {
      links.push({ experienceId: 'exp-sample-1', status: 'confirmed', rationale: 'Profiled p95 latency logs and distributed traces to pinpoint bottleneck.' });
      links.push({ experienceId: 'exp-sample-4', status: 'confirmed', rationale: 'Audited 1,200 annotated records to isolate label noise.' });
    }
    if (c.id === 'comp-problem-solving') {
      links.push({ experienceId: 'exp-sample-1', status: 'confirmed', rationale: 'Resolved rate-limit burst via request coalescing and parallel validation.' });
      links.push({ experienceId: 'exp-sample-2', status: 'confirmed', rationale: 'Eliminated Raft split-vote livelocks with deterministic simulator.' });
    }
    if (c.id === 'comp-technical') {
      links.push({ experienceId: 'exp-sample-1', status: 'confirmed', rationale: 'Implemented distributed tracing and checkout gateway refactor.' });
      links.push({ experienceId: 'exp-sample-2', status: 'confirmed', rationale: 'Built Go consensus modules and seeded fault-injection suite.' });
      links.push({ experienceId: 'exp-sample-4', status: 'suggested', rationale: 'AI Suggestion: Built Python span-validation and NLP scoring pipeline.' });
    }
    if (c.id === 'comp-leadership') {
      links.push({ experienceId: 'exp-sample-3', status: 'confirmed', rationale: 'Led 45-member club operations and aligned mechanical/software leads.' });
      links.push({ experienceId: 'exp-sample-2', status: 'suggested', rationale: 'AI Suggestion: Guided teammates on Go concurrency and race detection.' });
    }
    if (c.id === 'comp-conflict') {
      links.push({ experienceId: 'exp-sample-3', status: 'confirmed', rationale: 'Mediated mechanical vs. software subteam friction via listening sessions.' });
    }
    if (c.id === 'comp-communication') {
      links.push({ experienceId: 'exp-sample-3', status: 'confirmed', rationale: 'Facilitated joint interface-freeze workshop and shared spec sheet.' });
      links.push({ experienceId: 'exp-sample-1', status: 'suggested', rationale: 'AI Suggestion: Authored RFC to align team on low-risk caching approach.' });
    }
    if (c.id === 'comp-ownership') {
      links.push({ experienceId: 'exp-sample-1', status: 'confirmed', rationale: 'Owned investigation through canary rollout to 100% production.' });
      links.push({ experienceId: 'exp-sample-2', status: 'suggested', rationale: 'AI Suggestion: Stepped up to build deterministic testing to unblock team.' });
    }
    if (c.id === 'comp-collaboration') {
      links.push({ experienceId: 'exp-sample-3', status: 'confirmed', rationale: 'Established cross-subteam standups and shared CAD notice norms.' });
      links.push({ experienceId: 'exp-sample-5', status: 'suggested', rationale: 'AI Suggestion: Coordinated team pivot during late-night API outage.' });
    }
    if (c.id === 'comp-adaptability') {
      links.push({ experienceId: 'exp-sample-5', status: 'confirmed', rationale: 'Pivoted architecture when municipal API failed mid-hackathon.' });
    }
    if (c.id === 'comp-decision') {
      links.push({ experienceId: 'exp-sample-1', status: 'confirmed', rationale: 'Traded ambitious rewrite for behind-flag parallelization before peak.' });
      links.push({ experienceId: 'exp-sample-3', status: 'confirmed', rationale: 'Froze chassis early to protect software calibration window.' });
    }
    if (c.id === 'comp-detail') {
      links.push({ experienceId: 'exp-sample-4', status: 'confirmed', rationale: 'Documented 14 subtle nested entity annotation edge cases.' });
    }
    if (c.id === 'comp-resilience') {
      links.push({ experienceId: 'exp-sample-5', status: 'suggested', rationale: 'AI Suggestion: Recovered demo momentum after Saturday night API failure.' });
    }
    return { ...c, links };
  });

  const interviewAnswers = [
    {
      id: 'ans-sample-1',
      question: 'Tell me about a time you had to make a difficult technical or product trade-off.',
      experienceId: 'exp-sample-1',
      targetRole: 'Software Engineer',
      answerFormat: 'STAR',
      answerLength: 'Standard',
      generatedResponse:
        'During my internship at Northstar Commerce, mobile checkout load times had crept above 2.8 seconds right before our back-to-school traffic peak. Because checkout spanned three legacy services without unified tracing, the team was split on what was actually slow.\n\nMy responsibility was to diagnose the bottleneck and ship a safe fix before peak week. I added trace spans across the gateway, analyzed two weeks of p95 latency logs, and found three sequential validation calls that could safely run in parallel.\n\nThe core trade-off was whether to rewrite the legacy promo service or parallelize the read-only calls and cache static tax tables for 10 minutes behind a feature flag. A rewrite was cleaner long-term, but too risky two weeks before peak traffic. I wrote a short RFC advocating for the incremental path, handled an undocumented inventory rate limit with request coalescing, and partnered with QA on timeout fallbacks.\n\nAs a result, median mobile checkout latency dropped from 2.8 seconds to 1.4 seconds, p95 fell by 38%, and we promoted the change to 100% of traffic with zero Sev-1 incidents.',
      editedResponse:
        'During my internship at Northstar Commerce, mobile checkout load times had crept above 2.8 seconds right before our back-to-school traffic peak. Because checkout spanned three legacy services without unified tracing, the team was split on what was actually slow.\n\nMy responsibility was to diagnose the bottleneck and ship a safe fix before peak week. I added trace spans across the gateway, analyzed two weeks of p95 latency logs, and found three sequential validation calls that could safely run in parallel.\n\nThe core trade-off was whether to rewrite the legacy promo service or parallelize the read-only calls and cache static tax tables for 10 minutes behind a feature flag. A rewrite was cleaner long-term, but too risky two weeks before peak traffic. I wrote a short RFC advocating for the incremental path, handled an undocumented inventory rate limit with request coalescing, and partnered with QA on timeout fallbacks.\n\nAs a result, median mobile checkout latency dropped from 2.8 seconds to 1.4 seconds, p95 fell by 38%, and we promoted the change to 100% of traffic with zero Sev-1 incidents.',
      breakdown: {
        Situation: 'Mobile checkout latency exceeded 2.8s ahead of peak traffic with unclear root cause.',
        Task: 'Diagnose latency drivers and deliver a low-risk mitigation.',
        Action: 'Added tracing, chose parallelization & short caching over risky rewrite, mitigated rate-limit burst.',
        Result: 'Median latency cut in half (2.8s to 1.4s), p95 down 38%, zero Sev-1 incidents.',
      },
      keyPoints: [
        'Grounded decision in trace data rather than assumptions',
        'Explicitly weighed long-term cleanliness against peak-traffic risk',
        'Handled unexpected rate-limit obstacle cleanly in staging',
      ],
      suggestions: [
        'Mention briefly how long the canary rollout ran if asked in follow-up.',
      ],
      createdAt: daysAgo(2),
    },
  ];

  const activities = [
    { id: 'act-1', type: 'answer', label: 'Saved STAR response for "Checkout Latency Optimization"', timestamp: daysAgo(2) },
    { id: 'act-2', type: 'experience', label: 'Added draft experience "Civic Transit Accessibility Hackathon Pivot"', timestamp: daysAgo(3) },
    { id: 'act-3', type: 'competency', label: 'Confirmed Conflict Resolution on Robotics Club experience', timestamp: daysAgo(4) },
  ];

  const profile = {
    name: 'Alex',
    goals: ['Prepare for upcoming behavioral interviews', 'Organize past internships and projects'],
    industries: ['Software Engineering', 'Product Management'],
    onboardingCompleted: false,
  };

  return {
    experiences,
    competencies,
    interviewAnswers,
    practiceSessions: [],
    activities,
    profile,
  };
}

/* ============================================================================
 * 4. PERSISTENCE ABSTRACTION LAYER (localStorage)
 * ============================================================================ */

const STORAGE_PREFIX = 'anecdote_v1_';

const storageService = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors gracefully
    }
  },
  loadAll() {
    const initialized = this.get('initialized', false);
    if (!initialized) {
      const demo = createDemoData();
      this.saveAll(demo);
      this.set('initialized', true);
      return demo;
    }
    const demoFallback = createDemoData();
    return {
      experiences: this.get('experiences', demoFallback.experiences),
      competencies: this.get('competencies', demoFallback.competencies),
      interviewAnswers: this.get('interviewAnswers', demoFallback.interviewAnswers),
      practiceSessions: this.get('practiceSessions', []),
      activities: this.get('activities', demoFallback.activities),
      profile: this.get('profile', demoFallback.profile),
    };
  },
  saveAll(state) {
    this.set('experiences', state.experiences);
    this.set('competencies', state.competencies);
    this.set('interviewAnswers', state.interviewAnswers);
    this.set('practiceSessions', state.practiceSessions);
    this.set('activities', state.activities);
    this.set('profile', state.profile);
  },
  resetDemoData() {
    const demo = createDemoData();
    demo.profile.onboardingCompleted = true;
    this.saveAll(demo);
    this.set('initialized', true);
    return demo;
  },
  clearAllData(currentProfile) {
    const empty = {
      experiences: [],
      competencies: INITIAL_COMPETENCIES.map((c) => ({ ...c, links: [] })),
      interviewAnswers: [],
      practiceSessions: [],
      activities: [],
      profile: { ...currentProfile, onboardingCompleted: true },
    };
    this.saveAll(empty);
    this.set('initialized', true);
    return empty;
  },
};

/* ============================================================================
 * 5. GEMINI AI SERVICE LAYER (STRUCTURED JSON + EXPONENTIAL BACKOFF)
 * ============================================================================ */

const STRICT_AI_SYSTEM_RULES = `You are the storytelling intelligence engine for Anecdote, a personal experience and behavioral interview platform.
NON-NEGOTIABLE RULES:
1. NEVER fabricate personal experiences, achievements, metrics, numbers, responsibilities, or outcomes that are not explicitly present in the user's input.
2. If a field or detail is not present in the user's text, leave it as an empty string "" or explicitly note that it is missing. Do NOT guess or invent.
3. Preserve the user's authentic voice and concrete facts. Avoid generic corporate buzzwords, fluff, and clichés (e.g., "synergy", "spearheaded world-class results", "passionate team player").
4. Clearly distinguish confirmed user facts from your analytical suggestions or interpretations.
5. Prioritize specificity, clarity, honest reflection, and grounded storytelling.`;

async function callGeminiStructured({ systemInstruction, userPrompt, responseSchema }) {
  const apiKey = '';
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    systemInstruction: {
      parts: [{ text: `${STRICT_AI_SYSTEM_RULES}\n\n${systemInstruction}` }],
    },
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema,
      temperature: 0.35,
    },
  };

  const delays = [1000, 2000, 4000];
  let lastError = null;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if ((response.status === 429 || response.status >= 500) && attempt < delays.length) {
          await new Promise((r) => setTimeout(r, delays[attempt]));
          continue;
        }
        const errText = await response.text().catch(() => '');
        throw new Error(`AI request failed (${response.status}): ${errText.slice(0, 140) || 'Service unavailable'}`);
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new Error('AI returned an empty response. Please try again.');
      }

      const parsed = JSON.parse(text);
      return parsed;
    } catch (err) {
      lastError = err;
      if (attempt < delays.length && (err.name === 'TypeError' || String(err.message).includes('429'))) {
        await new Promise((r) => setTimeout(r, delays[attempt]));
        continue;
      }
      break;
    }
  }

  throw lastError || new Error('Unable to reach AI service. Please check your connection and try again.');
}

function formatExperienceContext(exp) {
  return JSON.stringify(
    {
      title: exp.title || '',
      organization: exp.organization || '',
      role: exp.role || '',
      category: exp.category || '',
      dates: [exp.startDate, exp.endDate].filter(Boolean).join(' - '),
      rawDescription: exp.rawDescription || '',
      situation: exp.situation || '',
      challenge: exp.challenge || '',
      task: exp.task || '',
      actions: exp.actions || '',
      decisions: exp.decisions || '',
      obstacles: exp.obstacles || '',
      results: exp.results || '',
      lessons: exp.lessons || '',
      skills: exp.skills || [],
      tags: exp.tags || [],
    },
    null,
    2
  );
}

const aiService = {
  // 1. Extract structured fields from unstructured raw text
  async extractExperience(rawText) {
    const schema = {
      type: 'OBJECT',
      properties: {
        title: { type: 'STRING' },
        organization: { type: 'STRING' },
        role: { type: 'STRING' },
        category: { type: 'STRING' },
        startDate: { type: 'STRING' },
        endDate: { type: 'STRING' },
        situation: { type: 'STRING' },
        challenge: { type: 'STRING' },
        task: { type: 'STRING' },
        actions: { type: 'STRING' },
        decisions: { type: 'STRING' },
        obstacles: { type: 'STRING' },
        results: { type: 'STRING' },
        lessons: { type: 'STRING' },
        skills: { type: 'ARRAY', items: { type: 'STRING' } },
        tags: { type: 'ARRAY', items: { type: 'STRING' } },
        aiSummary: { type: 'STRING' },
        missingNotes: { type: 'ARRAY', items: { type: 'STRING' } },
      },
      required: ['title', 'organization', 'role', 'category', 'situation', 'challenge', 'task', 'actions', 'results', 'skills', 'tags', 'aiSummary'],
    };

    const result = await callGeminiStructured({
      systemInstruction: `Extract structured experience fields from the user's raw text.
Category MUST be one of: ${EXPERIENCE_CATEGORIES.join(', ')}.
If a field is NOT clearly stated in the text, return an empty string "" (or empty array []). NEVER guess dates, metrics, or outcomes.`,
      userPrompt: `Extract a structured experience draft from this raw description:\n\n"""\n${rawText}\n"""`,
      responseSchema: schema,
    });

    if (!EXPERIENCE_CATEGORIES.includes(result.category)) {
      result.category = 'Work';
    }
    return result;
  },

  // 2. Deep 9-part editorial story analysis
  async analyzeExperience(experience) {
    const schema = {
      type: 'OBJECT',
      properties: {
        breakdown: {
          type: 'OBJECT',
          properties: {
            situation: { type: 'STRING' },
            challenge: { type: 'STRING' },
            task: { type: 'STRING' },
            action: { type: 'STRING' },
            result: { type: 'STRING' },
            skills: { type: 'ARRAY', items: { type: 'STRING' } },
            decisions: { type: 'STRING' },
            impact: { type: 'STRING' },
            lessons: { type: 'STRING' },
          },
          required: ['situation', 'challenge', 'task', 'action', 'result', 'skills', 'decisions', 'impact', 'lessons'],
        },
        missingInfo: { type: 'ARRAY', items: { type: 'STRING' } },
        vagueClaims: { type: 'ARRAY', items: { type: 'STRING' } },
        exampleOpportunities: { type: 'ARRAY', items: { type: 'STRING' } },
        transferableSkills: { type: 'ARRAY', items: { type: 'STRING' } },
        alternativeFramings: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              angle: { type: 'STRING' },
              explanation: { type: 'STRING' },
            },
            required: ['angle', 'explanation'],
          },
        },
        professionalSummary: { type: 'STRING' },
        completenessExplanation: { type: 'STRING' },
      },
      required: [
        'breakdown',
        'missingInfo',
        'vagueClaims',
        'exampleOpportunities',
        'transferableSkills',
        'alternativeFramings',
        'professionalSummary',
        'completenessExplanation',
      ],
    };

    return callGeminiStructured({
      systemInstruction: `Perform an honest, rigorous editorial analysis of the user's experience record.
In the 9-part breakdown, synthesize ONLY what is actually evidenced in the record. If an element (like Decisions, Impact, or Lessons) is missing or weak, explicitly say "Not yet specified in your record" rather than inventing it.
Identify missing information, highlight vague or unsupported claims, suggest concrete places where specific examples would strengthen credibility, list transferable skills, recommend 2-3 alternative interview framings, and write a crisp 1-2 sentence professional summary grounded solely in verified facts.`,
      userPrompt: `Analyze this saved experience:\n${formatExperienceContext(experience)}`,
      responseSchema: schema,
    });
  },

  // 3. Targeted follow-up questions
  async generateFollowUpQuestions(experience) {
    const schema = {
      type: 'OBJECT',
      properties: {
        questions: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              id: { type: 'STRING' },
              targetField: { type: 'STRING' },
              question: { type: 'STRING' },
              whyItMatters: { type: 'STRING' },
            },
            required: ['id', 'targetField', 'question', 'whyItMatters'],
          },
        },
      },
      required: ['questions'],
    };

    const res = await callGeminiStructured({
      systemInstruction: `Generate 3 to 5 specific, thoughtful follow-up questions to help the user fill gaps or sharpen details in this experience.
targetField must be one of: situation, challenge, task, actions, decisions, obstacles, results, lessons.
Keep questions direct, conversational, and grounded in what the user already wrote.`,
      userPrompt: `Generate follow-up questions for this experience:\n${formatExperienceContext(experience)}`,
      responseSchema: schema,
    });

    return res.questions || [];
  },

  // 4. Recommend most relevant experience for an interview question
  async recommendExperience(question, experiences) {
    const schema = {
      type: 'OBJECT',
      properties: {
        recommendedExperienceId: { type: 'STRING' },
        rationale: { type: 'STRING' },
        alternativeId: { type: 'STRING' },
        caveat: { type: 'STRING' },
      },
      required: ['recommendedExperienceId', 'rationale'],
    };

    const catalog = experiences.map((e) => ({
      id: e.id,
      title: e.title,
      role: e.role,
      organization: e.organization,
      category: e.category,
      summary: e.aiSummary || e.rawDescription?.slice(0, 220) || e.situation?.slice(0, 220),
      challenge: e.challenge?.slice(0, 160),
      results: e.results?.slice(0, 160),
      skills: e.skills,
    }));

    return callGeminiStructured({
      systemInstruction: `Select the single most relevant experience ID from the user's archive to answer the interview question.
Only pick an ID that exists in the provided list. Explain concisely why it fits and note any caveats (e.g. if results are still missing).`,
      userPrompt: `Interview Question: "${question}"\n\nUser Archive:\n${JSON.stringify(catalog, null, 2)}`,
      responseSchema: schema,
    });
  },

  // 5. Generate grounded behavioral interview answer
  async generateInterviewAnswer({ question, experience, format, length, targetRole }) {
    const lengthGuide = ANSWER_LENGTHS.find((l) => l.id === length) || ANSWER_LENGTHS[1];
    const schema = {
      type: 'OBJECT',
      properties: {
        response: { type: 'STRING' },
        structureBreakdown: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              section: { type: 'STRING' },
              summary: { type: 'STRING' },
            },
            required: ['section', 'summary'],
          },
        },
        keyPointsToEmphasize: { type: 'ARRAY', items: { type: 'STRING' } },
        suggestedImprovements: { type: 'ARRAY', items: { type: 'STRING' } },
        groundingNote: { type: 'STRING' },
      },
      required: ['response', 'structureBreakdown', 'keyPointsToEmphasize', 'suggestedImprovements'],
    };

    return callGeminiStructured({
      systemInstruction: `Craft an authentic, spoken behavioral interview answer using ONLY facts present in the selected experience.
CRITICAL: NEVER invent numbers, percentages, team sizes, timelines, or outcomes not present in the experience. If a useful detail (like quantified impact) is missing, frame the outcome honestly using what is known and note the gap in suggestedImprovements.
Format: ${format}
Target Length: ${length} (${lengthGuide.duration}, roughly ${lengthGuide.words})
Target Role/Industry: ${targetRole || 'General Professional'}
Write in natural first-person ("I...") suitable for speaking aloud—clear, grounded, zero corporate clichés.`,
      userPrompt: `Interview Question: "${question}"\n\nSelected Experience:\n${formatExperienceContext(experience)}`,
      responseSchema: schema,
    });
  },

  // 6. Analyze competencies across archive (always returns suggestions, never confirmed)
  async analyzeCompetencies(experiences, competencies) {
    const schema = {
      type: 'OBJECT',
      properties: {
        suggestions: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              competencyId: { type: 'STRING' },
              experienceId: { type: 'STRING' },
              rationale: { type: 'STRING' },
            },
            required: ['competencyId', 'experienceId', 'rationale'],
          },
        },
      },
      required: ['suggestions'],
    };

    const compList = competencies.map((c) => ({ id: c.id, name: c.name, description: c.description }));
    const expList = experiences.map((e) => ({
      id: e.id,
      title: e.title,
      role: e.role,
      situation: e.situation,
      challenge: e.challenge,
      actions: e.actions,
      decisions: e.decisions,
      results: e.results,
    }));

    const res = await callGeminiStructured({
      systemInstruction: `Review the user's experiences and suggest high-signal competency links from the provided competency list.
Only suggest a link when there is concrete behavioral evidence in the experience—not merely because a buzzword appears.
Return concise, evidence-based rationales. Limit to the strongest 12 suggestions total.`,
      userPrompt: `Competencies:\n${JSON.stringify(compList)}\n\nExperiences:\n${JSON.stringify(expList)}`,
      responseSchema: schema,
    });

    return res.suggestions || [];
  },

  // 7. Generate tailored practice questions
  async generatePracticeQuestions({ targetRole, themes, count }) {
    const schema = {
      type: 'OBJECT',
      properties: {
        questions: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              id: { type: 'STRING' },
              theme: { type: 'STRING' },
              question: { type: 'STRING' },
              whatInterviewersLookFor: { type: 'STRING' },
            },
            required: ['id', 'theme', 'question', 'whatInterviewersLookFor'],
          },
        },
      },
      required: ['questions'],
    };

    const res = await callGeminiStructured({
      systemInstruction: `Generate exactly ${count} realistic, sharp behavioral interview questions tailored to the target role and selected themes.
Avoid robotic phrasing. Questions should invite concrete past examples ("Tell me about a time...").`,
      userPrompt: `Target Role/Industry: ${targetRole || 'General Professional'}\nSelected Themes: ${themes.join(', ')}\nQuestion Count: ${count}`,
      responseSchema: schema,
    });

    return (res.questions || []).slice(0, count);
  },

  // 8. Evaluate practice answer across 7 qualitative dimensions
  async evaluateInterviewAnswer({ question, answer, targetRole }) {
    const schema = {
      type: 'OBJECT',
      properties: {
        overallSummary: { type: 'STRING' },
        dimensions: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              name: { type: 'STRING' },
              rating: { type: 'STRING' },
              assessment: { type: 'STRING' },
            },
            required: ['name', 'rating', 'assessment'],
          },
        },
        strengths: { type: 'ARRAY', items: { type: 'STRING' } },
        improvements: { type: 'ARRAY', items: { type: 'STRING' } },
      },
      required: ['overallSummary', 'dimensions', 'strengths', 'improvements'],
    };

    return callGeminiStructured({
      systemInstruction: `Evaluate the user's behavioral interview practice answer honestly and constructively.
You MUST evaluate exactly these 7 dimensions in order:
1. Specificity
2. Clarity
3. Structure
4. Relevance
5. Demonstrated Ownership
6. Credibility
7. Impact

For each dimension, assign a qualitative rating of "Strong", "Developing", or "Needs Work", followed by a 1-2 sentence grounded assessment.
Never claim this predicts real interview hiring outcomes. Never invent facts when suggesting improvements.`,
      userPrompt: `Target Role: ${targetRole || 'General Professional'}\nQuestion: "${question}"\nUser's Answer:\n"""\n${answer}\n"""`,
      responseSchema: schema,
    });
  },
};

/* ============================================================================
 * 6. SHARED EDITORIAL UI PRIMITIVES
 * ============================================================================ */

function AnecdoteLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="w-7 h-7 rounded-md bg-[#131923] border border-[#2A3444] flex items-center justify-center shrink-0">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="5" height="5" rx="1" fill="#438DFF" />
          <rect x="9" y="2" width="5" height="5" rx="1" stroke="#F1F4F9" strokeWidth="1.25" />
          <rect x="2" y="9" width="5" height="5" rx="1" stroke="#929BAA" strokeWidth="1.25" />
          <path d="M9.5 11.5H14M11.75 9.25V13.75" stroke="#438DFF" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[13px] font-semibold tracking-[0.14em] text-[#F1F4F9]">ANECDOTE</span>
          <span className="text-[10px] text-[#929BAA] mt-0.5 tracking-tight">Your experiences, remembered.</span>
        </div>
      )}
    </div>
  );
}

function CompletenessBadge({ completeness }) {
  const { score, status } = completeness || { score: 0, status: 'Needs Detail' };
  const colorMap = {
    Complete: 'text-[#2E9E6B] bg-[#2E9E6B]/10 border-[#2E9E6B]/30',
    Developing: 'text-[#438DFF] bg-[#438DFF]/10 border-[#438DFF]/30',
    'Needs Detail': 'text-[#D99B26] bg-[#D99B26]/10 border-[#D99B26]/30',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded border tabular-nums ${colorMap[status]}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {score}% · {status}
    </span>
  );
}

function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md bg-[#131923] border border-[#222A36] rounded-lg p-6 shadow-2xl">
        <h3 className="text-base font-semibold text-[#F1F4F9]">{title}</h3>
        <p className="text-sm text-[#929BAA] mt-2 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5 mt-6">
          <button
            onClick={onCancel}
            className="px-3.5 py-2 text-xs font-medium text-[#929BAA] hover:text-[#F1F4F9] bg-[#0E1219] border border-[#222A36] rounded-md transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors ${
              danger
                ? 'bg-red-500/90 hover:bg-red-500 text-white'
                : 'bg-[#438DFF] hover:bg-[#357AE8] text-white'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function formatRelativeDate(iso) {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function estimateSpeakingTime(text) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean).length;
  const seconds = Math.round((words / 145) * 60);
  if (words === 0) return { words: 0, label: '0s' };
  if (seconds < 60) return { words, label: `~${seconds}s` };
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return { words, label: `~${m}m ${s < 10 ? '0' : ''}${s}s` };
}

/* ============================================================================
 * 7. EXPERIENCE CREATION / EDIT MODAL (AI QUICK EXTRACT + MANUAL)
 * ============================================================================ */

function ExperienceModal({ open, initialExperience, onClose, onSave, notify }) {
  const isEditing = Boolean(initialExperience?.id);
  const [mode, setMode] = useState(isEditing ? 'manual' : 'extract');
  const [rawPaste, setRawPaste] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractNotes, setExtractNotes] = useState([]);

  const emptyForm = {
    title: '',
    organization: '',
    role: '',
    category: 'Work',
    startDate: '',
    endDate: '',
    rawDescription: '',
    situation: '',
    challenge: '',
    task: '',
    actions: '',
    decisions: '',
    obstacles: '',
    results: '',
    lessons: '',
    skillsText: '',
    tagsText: '',
    aiSummary: '',
    isSample: false,
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (open) {
      if (initialExperience) {
        setMode('manual');
        setForm({
          ...emptyForm,
          ...initialExperience,
          skillsText: (initialExperience.skills || []).join(', '),
          tagsText: (initialExperience.tags || []).join(', '),
        });
      } else {
        setMode('extract');
        setRawPaste('');
        setExtractNotes([]);
        setForm(emptyForm);
      }
    }
  }, [open, initialExperience]);

  if (!open) return null;

  const handleExtract = async () => {
    if (!rawPaste.trim() || rawPaste.trim().length < 20) {
      notify('Please paste at least a couple of sentences describing your experience.', 'warning');
      return;
    }
    setExtracting(true);
    try {
      const extracted = await aiService.extractExperience(rawPaste.trim());
      setForm({
        ...emptyForm,
        title: extracted.title || '',
        organization: extracted.organization || '',
        role: extracted.role || '',
        category: extracted.category || 'Work',
        startDate: extracted.startDate || '',
        endDate: extracted.endDate || '',
        rawDescription: rawPaste.trim(),
        situation: extracted.situation || '',
        challenge: extracted.challenge || '',
        task: extracted.task || '',
        actions: extracted.actions || '',
        decisions: extracted.decisions || '',
        obstacles: extracted.obstacles || '',
        results: extracted.results || '',
        lessons: extracted.lessons || '',
        skillsText: (extracted.skills || []).join(', '),
        tagsText: (extracted.tags || []).join(', '),
        aiSummary: extracted.aiSummary || '',
        isSample: false,
      });
      setExtractNotes(extracted.missingNotes || []);
      setMode('manual');
      notify('Experience extracted. Review and refine any blank fields before saving.', 'success');
    } catch (err) {
      notify(err.message || 'Could not extract experience.', 'error');
    } finally {
      setExtracting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      notify('Please provide a title for this experience.', 'warning');
      return;
    }
    const now = new Date().toISOString();
    const skills = form.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = form.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const record = {
      ...(initialExperience || {}),
      id: initialExperience?.id || `exp-${Date.now()}`,
      title: form.title.trim(),
      organization: form.organization.trim(),
      role: form.role.trim(),
      category: form.category,
      startDate: form.startDate.trim(),
      endDate: form.endDate.trim(),
      rawDescription: form.rawDescription.trim(),
      situation: form.situation.trim(),
      challenge: form.challenge.trim(),
      task: form.task.trim(),
      actions: form.actions.trim(),
      decisions: form.decisions.trim(),
      obstacles: form.obstacles.trim(),
      results: form.results.trim(),
      lessons: form.lessons.trim(),
      skills,
      tags,
      aiSummary: form.aiSummary.trim(),
      isSample: initialExperience?.isSample || false,
      createdAt: initialExperience?.createdAt || now,
      updatedAt: now,
    };
    record.completeness = calculateCompleteness(record);
    onSave(record, isEditing);
  };

  const fieldCls =
    'w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-sm text-[#F1F4F9] placeholder-[#5A6577] outline-none transition-colors';
  const labelCls = 'block text-xs font-medium text-[#929BAA] mb-1.5';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-3 sm:p-6">
      <div className="w-full max-w-3xl max-h-[92vh] bg-[#131923] border border-[#222A36] rounded-lg flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#222A36] bg-[#0E1219]">
          <div>
            <h2 className="text-base font-semibold text-[#F1F4F9]">
              {isEditing ? 'Edit Experience' : 'Capture New Experience'}
            </h2>
            <p className="text-xs text-[#929BAA] mt-0.5">
              Only a title is required. You can always enrich details later in Story Intelligence.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#929BAA] hover:text-[#F1F4F9] rounded-md hover:bg-[#1A2230] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        {!isEditing && (
          <div className="flex border-b border-[#222A36] bg-[#0E1219] px-6 gap-6">
            <button
              type="button"
              onClick={() => setMode('extract')}
              className={`py-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                mode === 'extract'
                  ? 'border-[#438DFF] text-[#F1F4F9]'
                  : 'border-transparent text-[#929BAA] hover:text-[#F1F4F9]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#438DFF]" />
              AI Quick Extract
            </button>
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`py-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                mode === 'manual'
                  ? 'border-[#438DFF] text-[#F1F4F9]'
                  : 'border-transparent text-[#929BAA] hover:text-[#F1F4F9]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Structured Form
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {mode === 'extract' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-md bg-[#0E1219] border border-[#222A36]">
                <div className="flex items-start gap-2.5">
                  <Wand2 className="w-4 h-4 text-[#438DFF] mt-0.5 shrink-0" />
                  <div className="text-xs text-[#929BAA] leading-relaxed">
                    Paste rough notes, resume bullets, or a voice-memo transcript. Anecdote will structure what is explicitly there and leave unstated fields blank—never fabricating metrics or outcomes.
                  </div>
                </div>
              </div>
              <div>
                <label className={labelCls}>Unstructured Experience Description</label>
                <textarea
                  rows={8}
                  value={rawPaste}
                  onChange={(e) => setRawPaste(e.target.value)}
                  placeholder="Example: Last fall I led a 3-person team to redesign our student newspaper's CMS after the old WordPress site kept crashing during finals week. We migrated to a static setup, cut hosting costs in half, and trained 12 editors..."
                  className={fieldCls}
                />
              </div>
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setMode('manual')}
                  className="text-xs text-[#929BAA] hover:text-[#F1F4F9] underline underline-offset-4"
                >
                  Skip extraction and enter manually
                </button>
                <button
                  type="button"
                  disabled={extracting}
                  onClick={handleExtract}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-50 text-white rounded-md transition-colors"
                >
                  {extracting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  {extracting ? 'Extracting Structure...' : 'Extract with AI'}
                </button>
              </div>
            </div>
          ) : (
            <form id="exp-form" onSubmit={handleSubmit} className="space-y-6">
              {extractNotes.length > 0 && (
                <div className="p-3.5 rounded-md bg-[#D99B26]/10 border border-[#D99B26]/30 text-xs text-[#F1F4F9]">
                  <div className="font-medium text-[#D99B26] mb-1">AI Extraction Notes (left blank to avoid guessing):</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[#929BAA]">
                    {extractNotes.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Basics */}
              <div>
                <h3 className="text-xs uppercase tracking-wider text-[#929BAA] font-semibold mb-3">1. Core Metadata</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Experience Title *</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g., Checkout Latency Optimization"
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Organization / Project</label>
                    <input
                      type="text"
                      value={form.organization}
                      onChange={(e) => setForm({ ...form, organization: e.target.value })}
                      placeholder="e.g., Northstar Commerce"
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Position / Role</label>
                    <input
                      type="text"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      placeholder="e.g., Product Engineering Intern"
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className={fieldCls}
                    >
                      {EXPERIENCE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelCls}>Start Date</label>
                      <input
                        type="text"
                        value={form.startDate}
                        onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                        placeholder="Jun 2025"
                        className={fieldCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>End Date</label>
                      <input
                        type="text"
                        value={form.endDate}
                        onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                        placeholder="Aug 2025"
                        className={fieldCls}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Story Elements */}
              <div className="pt-4 border-t border-[#222A36]">
                <h3 className="text-xs uppercase tracking-wider text-[#929BAA] font-semibold mb-3">2. Narrative Elements</h3>
                <div className="space-y-4">
                  <div>
                    <label className={labelCls}>Situation & Context</label>
                    <textarea
                      rows={2}
                      value={form.situation}
                      onChange={(e) => setForm({ ...form, situation: e.target.value })}
                      placeholder="What was happening? What was the environment or stakes?"
                      className={fieldCls}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Challenge / Problem</label>
                      <textarea
                        rows={2}
                        value={form.challenge}
                        onChange={(e) => setForm({ ...form, challenge: e.target.value })}
                        placeholder="What specific problem or ambiguity needed solving?"
                        className={fieldCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Your Responsibilities (Task)</label>
                      <textarea
                        rows={2}
                        value={form.task}
                        onChange={(e) => setForm({ ...form, task: e.target.value })}
                        placeholder="What were you specifically accountable for?"
                        className={fieldCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Actions Taken</label>
                    <textarea
                      rows={3}
                      value={form.actions}
                      onChange={(e) => setForm({ ...form, actions: e.target.value })}
                      placeholder="What concrete steps did you personally take?"
                      className={fieldCls}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Decisions & Trade-offs</label>
                      <textarea
                        rows={2}
                        value={form.decisions}
                        onChange={(e) => setForm({ ...form, decisions: e.target.value })}
                        placeholder="What judgment calls or trade-offs did you make?"
                        className={fieldCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Obstacles Encountered</label>
                      <textarea
                        rows={2}
                        value={form.obstacles}
                        onChange={(e) => setForm({ ...form, obstacles: e.target.value })}
                        placeholder="What went wrong or pushed back along the way?"
                        className={fieldCls}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Results & Impact</label>
                      <textarea
                        rows={2}
                        value={form.results}
                        onChange={(e) => setForm({ ...form, results: e.target.value })}
                        placeholder="What changed as a consequence? Include verified outcomes."
                        className={fieldCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Lessons Learned</label>
                      <textarea
                        rows={2}
                        value={form.lessons}
                        onChange={(e) => setForm({ ...form, lessons: e.target.value })}
                        placeholder="What did this teach you or change about how you work?"
                        className={fieldCls}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Skills & Tags */}
              <div className="pt-4 border-t border-[#222A36]">
                <h3 className="text-xs uppercase tracking-wider text-[#929BAA] font-semibold mb-3">3. Skills & Metadata</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Skills Demonstrated (comma-separated)</label>
                    <input
                      type="text"
                      value={form.skillsText}
                      onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                      placeholder="TypeScript, RFC Writing, SQL"
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={form.tagsText}
                      onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                      placeholder="Backend, Leadership, High-Impact"
                      className={fieldCls}
                    />
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {mode === 'manual' && (
          <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-[#222A36] bg-[#0E1219]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-[#929BAA] hover:text-[#F1F4F9] bg-[#131923] border border-[#222A36] rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="exp-form"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {isEditing ? 'Save Changes' : 'Save to Archive'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. MODULE A: OVERVIEW DASHBOARD
 * ============================================================================ */

function OverviewView({
  profile,
  experiences,
  competencies,
  interviewAnswers,
  practiceSessions,
  activities,
  onNavigate,
  onQuickCapture,
  onOpenExperience,
  onAnalyzeExperience,
}) {
  const totalExperiences = experiences.length;

  const competencyStats = useMemo(() => {
    let confirmedCount = 0;
    let suggestedCount = 0;
    const coverage = competencies.map((c) => {
      const confirmed = c.links.filter((l) => l.status === 'confirmed').length;
      const suggested = c.links.filter((l) => l.status === 'suggested').length;
      if (confirmed > 0) confirmedCount++;
      else if (suggested > 0) suggestedCount++;
      return { ...c, confirmed, suggested, total: confirmed + suggested };
    });
    return {
      confirmedCount,
      suggestedCount,
      identifiedTotal: confirmedCount + suggestedCount,
      coverage: coverage.sort((a, b) => b.confirmed - a.confirmed || b.suggested - a.suggested),
    };
  }, [competencies]);

  const questionsPracticed = useMemo(() => {
    const practicedInSessions = practiceSessions.reduce((acc, s) => acc + (s.answers?.filter((a) => a.answer?.trim()).length || 0), 0);
    return practicedInSessions + interviewAnswers.length;
  }, [practiceSessions, interviewAnswers]);

  const needsDetailStories = useMemo(
    () => experiences.filter((e) => (e.completeness?.score || 0) < 75),
    [experiences]
  );

  const underEvidencedComps = useMemo(
    () => competencyStats.coverage.filter((c) => c.confirmed === 0).slice(0, 4),
    [competencyStats]
  );

  const recentExperiences = useMemo(
    () => [...experiences].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 4),
    [experiences]
  );

  const maxBar = Math.max(3, ...competencyStats.coverage.map((c) => c.total));

  return (
    <div className="space-y-8">
      {/* Top Editorial Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#222A36]">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Overview</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F1F4F9]">
            Welcome back, {profile.name || 'Storyteller'}.
          </h1>
          <p className="text-sm text-[#929BAA] mt-1.5 max-w-xl">
            Your experience library is organized and ready. Capture new stories, strengthen gaps, or shape answers for upcoming interviews.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onQuickCapture}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Quick Capture
          </button>
          <button
            onClick={() => onNavigate('studio')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#131923] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md transition-colors"
          >
            <Mic className="w-3.5 h-3.5 text-[#438DFF]" />
            Open Interview Studio
          </button>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-[#929BAA]">
            <span>Experiences Saved</span>
            <Archive className="w-4 h-4 text-[#438DFF]" />
          </div>
          <div className="text-2xl font-semibold text-[#F1F4F9] mt-2.5 tabular-nums">{totalExperiences}</div>
          <div className="text-[11px] text-[#929BAA] mt-1">
            {experiences.filter((e) => e.isSample).length} sample · {experiences.filter((e) => !e.isSample).length} personal
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-[#929BAA]">
            <span>Competencies Mapped</span>
            <Network className="w-4 h-4 text-[#2E9E6B]" />
          </div>
          <div className="text-2xl font-semibold text-[#F1F4F9] mt-2.5 tabular-nums">
            {competencyStats.identifiedTotal}
            <span className="text-sm font-normal text-[#929BAA]"> / {competencies.length}</span>
          </div>
          <div className="text-[11px] text-[#929BAA] mt-1">
            {competencyStats.confirmedCount} confirmed · {competencyStats.suggestedCount} AI suggested
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-[#929BAA]">
            <span>Answers & Practice</span>
            <Target className="w-4 h-4 text-[#438DFF]" />
          </div>
          <div className="text-2xl font-semibold text-[#F1F4F9] mt-2.5 tabular-nums">{questionsPracticed}</div>
          <div className="text-[11px] text-[#929BAA] mt-1">
            {interviewAnswers.length} studio answers · {practiceSessions.length} practice sessions
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-[#929BAA]">
            <span>Stories Needing Detail</span>
            <AlertCircle className="w-4 h-4 text-[#D99B26]" />
          </div>
          <div className="text-2xl font-semibold text-[#F1F4F9] mt-2.5 tabular-nums">{needsDetailStories.length}</div>
          <div className="text-[11px] text-[#929BAA] mt-1">
            {needsDetailStories.length === 0 ? 'All stories well-documented' : 'Missing decisions, results, or lessons'}
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Competency Coverage Visualization */}
        <div className="lg:col-span-2 bg-[#131923] border border-[#222A36] rounded-lg p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-[#F1F4F9]">Competency Coverage</h2>
              <p className="text-xs text-[#929BAA] mt-0.5">
                Confirmed evidence vs. AI-suggested matches across your core competencies.
              </p>
            </div>
            <button
              onClick={() => onNavigate('map')}
              className="text-xs text-[#438DFF] hover:underline flex items-center gap-1"
            >
              Open Story Map <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3">
            {competencyStats.coverage.slice(0, 8).map((comp) => (
              <div key={comp.id} className="grid grid-cols-12 items-center gap-3">
                <div className="col-span-4 sm:col-span-3 text-xs text-[#F1F4F9] truncate">{comp.name}</div>
                <div className="col-span-6 sm:col-span-7 h-2 bg-[#0E1219] rounded-full overflow-hidden flex border border-[#222A36]">
                  {comp.confirmed > 0 && (
                    <div
                      style={{ width: `${(comp.confirmed / maxBar) * 100}%` }}
                      className="h-full bg-[#438DFF]"
                      title={`${comp.confirmed} confirmed`}
                    />
                  )}
                  {comp.suggested > 0 && (
                    <div
                      style={{ width: `${(comp.suggested / maxBar) * 100}%` }}
                      className="h-full bg-[#D99B26]/70"
                      title={`${comp.suggested} AI suggested`}
                    />
                  )}
                </div>
                <div className="col-span-2 text-right text-[11px] text-[#929BAA] tabular-nums">
                  {comp.confirmed}c · {comp.suggested}s
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-5 mt-5 pt-4 border-t border-[#222A36] text-[11px] text-[#929BAA]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#438DFF]" /> Confirmed Evidence
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#D99B26]/70" /> AI Suggested (Needs Review)
            </span>
          </div>
        </div>

        {/* Insights & Suggested Next Actions */}
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-4 h-4 text-[#D99B26]" />
              <h2 className="text-sm font-semibold text-[#F1F4F9]">Insights & Next Actions</h2>
            </div>

            <div className="space-y-3">
              {needsDetailStories.slice(0, 2).map((story) => (
                <div key={story.id} className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-[#F1F4F9] line-clamp-1">{story.title}</span>
                    <span className="text-[11px] text-[#D99B26] tabular-nums shrink-0">{story.completeness.score}%</span>
                  </div>
                  <p className="text-[11px] text-[#929BAA] mt-1 leading-relaxed">
                    Missing: {story.completeness.missingFields.slice(0, 3).join(', ')}.
                  </p>
                  <button
                    onClick={() => onAnalyzeExperience(story.id)}
                    className="mt-2 text-[11px] font-medium text-[#438DFF] hover:underline inline-flex items-center gap-1"
                  >
                    Enrich in Story Intelligence <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {underEvidencedComps.length > 0 && (
                <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
                  <div className="text-xs font-medium text-[#F1F4F9]">Unconfirmed Competencies</div>
                  <p className="text-[11px] text-[#929BAA] mt-1 leading-relaxed">
                    No confirmed stories yet for{' '}
                    <span className="text-[#F1F4F9]">
                      {underEvidencedComps.map((c) => c.name).join(', ')}
                    </span>
                    .
                  </p>
                  <button
                    onClick={() => onNavigate('map')}
                    className="mt-2 text-[11px] font-medium text-[#438DFF] hover:underline inline-flex items-center gap-1"
                  >
                    Review Story Map <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}

              {practiceSessions.length === 0 && (
                <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
                  <div className="text-xs font-medium text-[#F1F4F9]">Run a Mock Practice Session</div>
                  <p className="text-[11px] text-[#929BAA] mt-1 leading-relaxed">
                    Test your delivery on tailored behavioral questions and get 7-dimension qualitative feedback.
                  </p>
                  <button
                    onClick={() => onNavigate('practice')}
                    className="mt-2 text-[11px] font-medium text-[#438DFF] hover:underline inline-flex items-center gap-1"
                  >
                    Enter Practice Room <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Grid: Recent Experiences & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#131923] border border-[#222A36] rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#F1F4F9]">Recently Updated Experiences</h2>
            <button
              onClick={() => onNavigate('archive')}
              className="text-xs text-[#438DFF] hover:underline flex items-center gap-1"
            >
              View Archive <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {recentExperiences.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#929BAA]">
              No experiences yet. Click Quick Capture to add your first story.
            </div>
          ) : (
            <div className="divide-y divide-[#222A36]">
              {recentExperiences.map((exp) => (
                <div
                  key={exp.id}
                  onClick={() => onOpenExperience(exp.id)}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[#F1F4F9] group-hover:text-[#438DFF] transition-colors truncate">
                        {exp.title}
                      </span>
                      {exp.isSample && (
                        <span className="px-1.5 py-0.5 text-[10px] rounded bg-[#222A36] text-[#929BAA]">Sample</span>
                      )}
                    </div>
                    <div className="text-xs text-[#929BAA] mt-0.5">
                      {[exp.role, exp.organization, exp.category].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <CompletenessBadge completeness={exp.completeness} />
                    <ChevronRight className="w-4 h-4 text-[#5A6577] group-hover:text-[#F1F4F9] transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-4 h-4 text-[#929BAA]" />
            <h2 className="text-sm font-semibold text-[#F1F4F9]">Recent Activity</h2>
          </div>
          {activities.length === 0 ? (
            <p className="text-xs text-[#929BAA]">Your recent actions will appear here.</p>
          ) : (
            <div className="space-y-3.5">
              {activities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#438DFF] mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-[#F1F4F9] leading-snug">{act.label}</p>
                    <p className="text-[11px] text-[#929BAA] mt-0.5">{formatRelativeDate(act.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. MODULE B: MY ARCHIVE (SEARCH, FILTER, SORT, PROFILE VIEW)
 * ============================================================================ */

function ArchiveView({
  experiences,
  selectedExperienceId,
  onSelectExperience,
  onAddExperience,
  onEditExperience,
  onDeleteExperience,
  onAnalyzeInIntelligence,
  onUseInStudio,
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [orgFilter, setOrgFilter] = useState('All');
  const [skillFilter, setSkillFilter] = useState('All');
  const [completenessFilter, setCompletenessFilter] = useState('All');
  const [sortBy, setSortBy] = useState('updated');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const organizations = useMemo(
    () => Array.from(new Set(experiences.map((e) => e.organization).filter(Boolean))).sort(),
    [experiences]
  );

  const allSkills = useMemo(
    () => Array.from(new Set(experiences.flatMap((e) => e.skills || []))).sort(),
    [experiences]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return experiences
      .filter((e) => {
        if (categoryFilter !== 'All' && e.category !== categoryFilter) return false;
        if (orgFilter !== 'All' && e.organization !== orgFilter) return false;
        if (skillFilter !== 'All' && !(e.skills || []).includes(skillFilter)) return false;
        if (completenessFilter !== 'All' && e.completeness?.status !== completenessFilter) return false;
        if (q) {
          const hay = [
            e.title,
            e.organization,
            e.role,
            e.category,
            e.rawDescription,
            e.situation,
            e.challenge,
            e.actions,
            e.results,
            ...(e.skills || []),
            ...(e.tags || []),
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'completeness') return (b.completeness?.score || 0) - (a.completeness?.score || 0);
        if (sortBy === 'date') return (b.startDate || '').localeCompare(a.startDate || '');
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
  }, [experiences, search, categoryFilter, orgFilter, skillFilter, completenessFilter, sortBy]);

  const activeProfile = useMemo(
    () => experiences.find((e) => e.id === selectedExperienceId) || null,
    [experiences, selectedExperienceId]
  );

  if (activeProfile) {
    const sections = [
      { label: 'Situation & Context', value: activeProfile.situation },
      { label: 'Challenge / Problem', value: activeProfile.challenge },
      { label: 'Responsibilities (Task)', value: activeProfile.task },
      { label: 'Actions Taken', value: activeProfile.actions },
      { label: 'Decisions & Trade-offs', value: activeProfile.decisions },
      { label: 'Obstacles Encountered', value: activeProfile.obstacles },
      { label: 'Results & Impact', value: activeProfile.results },
      { label: 'Lessons Learned', value: activeProfile.lessons },
    ];

    return (
      <div className="space-y-6">
        <button
          onClick={() => onSelectExperience(null)}
          className="inline-flex items-center gap-1.5 text-xs text-[#929BAA] hover:text-[#F1F4F9] transition-colors"
        >
          ← Back to My Archive
        </button>

        {/* Profile Header */}
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-[#0E1219] border border-[#222A36] text-[#929BAA]">
                  {activeProfile.category}
                </span>
                {activeProfile.isSample && (
                  <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-[#222A36] text-[#929BAA]">
                    Sample Record
                  </span>
                )}
                <CompletenessBadge completeness={activeProfile.completeness} />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#F1F4F9]">{activeProfile.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#929BAA] mt-2">
                {activeProfile.role && (
                  <span className="flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5" /> {activeProfile.role}
                  </span>
                )}
                {activeProfile.organization && <span>{activeProfile.organization}</span>}
                {(activeProfile.startDate || activeProfile.endDate) && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {[activeProfile.startDate, activeProfile.endDate].filter(Boolean).join(' – ')}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => onAnalyzeInIntelligence(activeProfile.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Analyze in Story Intelligence
              </button>
              <button
                onClick={() => onUseInStudio(activeProfile.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md transition-colors"
              >
                <Mic className="w-3.5 h-3.5 text-[#438DFF]" />
                Use in Interview Studio
              </button>
              <button
                onClick={() => onEditExperience(activeProfile)}
                className="p-2 text-[#929BAA] hover:text-[#F1F4F9] bg-[#0E1219] border border-[#222A36] rounded-md transition-colors"
                title="Edit experience"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeleteTarget(activeProfile)}
                className="p-2 text-[#929BAA] hover:text-red-400 bg-[#0E1219] border border-[#222A36] rounded-md transition-colors"
                title="Delete experience"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {activeProfile.aiSummary && (
            <div className="mt-5 p-4 rounded-md bg-[#0E1219] border border-[#222A36]">
              <div className="text-[11px] uppercase tracking-wider text-[#438DFF] font-medium mb-1">
                Professional Summary
              </div>
              <p className="text-sm text-[#F1F4F9] leading-relaxed">{activeProfile.aiSummary}</p>
            </div>
          )}

          {activeProfile.completeness?.missingFields?.length > 0 && (
            <div className="mt-4 flex items-center gap-2 text-xs text-[#D99B26]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Missing details: {activeProfile.completeness.missingFields.join(', ')}</span>
            </div>
          )}
        </div>

        {/* Structured Narrative Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((sec) => (
            <div key={sec.label} className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#929BAA] mb-2">{sec.label}</div>
              {sec.value ? (
                <p className="text-sm text-[#F1F4F9] leading-relaxed whitespace-pre-wrap">{sec.value}</p>
              ) : (
                <p className="text-xs italic text-[#5A6577]">Not yet captured. Edit or use Story Intelligence to add.</p>
              )}
            </div>
          ))}
        </div>

        {/* Skills & Tags */}
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5 flex flex-wrap gap-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#929BAA] mb-2">Skills</div>
            <div className="flex flex-wrap gap-1.5">
              {(activeProfile.skills || []).length > 0 ? (
                activeProfile.skills.map((s) => (
                  <span key={s} className="px-2.5 py-1 text-xs rounded bg-[#0E1219] border border-[#222A36] text-[#F1F4F9]">
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#5A6577]">None listed</span>
              )}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#929BAA] mb-2">Tags</div>
            <div className="flex flex-wrap gap-1.5">
              {(activeProfile.tags || []).length > 0 ? (
                activeProfile.tags.map((t) => (
                  <span key={t} className="px-2.5 py-1 text-xs rounded bg-[#438DFF]/10 border border-[#438DFF]/25 text-[#438DFF]">
                    #{t}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#5A6577]">None listed</span>
              )}
            </div>
          </div>
        </div>

        <ConfirmModal
          open={Boolean(deleteTarget)}
          title="Delete Experience"
          message={`Are you sure you want to permanently remove "${deleteTarget?.title}" from your archive?`}
          confirmLabel="Delete Experience"
          danger
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            onDeleteExperience(deleteTarget.id);
            setDeleteTarget(null);
            onSelectExperience(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#222A36]">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">My Archive</p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Experience Library</h1>
          <p className="text-sm text-[#929BAA] mt-1">
            A structured repository of your projects, roles, and turning points.
          </p>
        </div>
        <button
          onClick={onAddExperience}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Experience
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#929BAA] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by keyword, title, organization, skill, or tag..."
            className="w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md pl-9 pr-3 py-2 text-sm text-[#F1F4F9] placeholder-[#5A6577] outline-none"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-1.5 text-xs text-[#F1F4F9] outline-none"
          >
            <option value="All">All Categories</option>
            {EXPERIENCE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={orgFilter}
            onChange={(e) => setOrgFilter(e.target.value)}
            className="bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-1.5 text-xs text-[#F1F4F9] outline-none"
          >
            <option value="All">All Organizations</option>
            {organizations.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-1.5 text-xs text-[#F1F4F9] outline-none"
          >
            <option value="All">All Skills</option>
            {allSkills.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={completenessFilter}
            onChange={(e) => setCompletenessFilter(e.target.value)}
            className="bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-1.5 text-xs text-[#F1F4F9] outline-none"
          >
            <option value="All">Any Completeness</option>
            <option value="Complete">Complete (80%+)</option>
            <option value="Developing">Developing (50–79%)</option>
            <option value="Needs Detail">Needs Detail (&lt;50%)</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-1.5 text-xs text-[#F1F4F9] outline-none"
          >
            <option value="updated">Sort: Recently Updated</option>
            <option value="completeness">Sort: Completeness</option>
            <option value="date">Sort: Date</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-12 text-center">
          <Archive className="w-8 h-8 text-[#5A6577] mx-auto mb-3" />
          <h3 className="text-sm font-medium text-[#F1F4F9]">No matching experiences found</h3>
          <p className="text-xs text-[#929BAA] mt-1">Try adjusting your filters or capture a new experience.</p>
          <button
            onClick={onAddExperience}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#438DFF] text-white rounded-md"
          >
            <Plus className="w-3.5 h-3.5" /> Add Experience
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((exp) => (
            <div
              key={exp.id}
              onClick={() => onSelectExperience(exp.id)}
              className="bg-[#131923] border border-[#222A36] hover:border-[#364459] rounded-lg p-5 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-[#0E1219] border border-[#222A36] text-[#929BAA]">
                      {exp.category}
                    </span>
                    {exp.isSample && (
                      <span className="px-1.5 py-0.5 text-[10px] rounded bg-[#222A36] text-[#929BAA]">Sample</span>
                    )}
                  </div>
                  <CompletenessBadge completeness={exp.completeness} />
                </div>

                <h3 className="text-base font-semibold text-[#F1F4F9] group-hover:text-[#438DFF] transition-colors">
                  {exp.title}
                </h3>
                <p className="text-xs text-[#929BAA] mt-1">
                  {[exp.role, exp.organization].filter(Boolean).join(' · ')}
                  {(exp.startDate || exp.endDate) &&
                    ` · ${[exp.startDate, exp.endDate].filter(Boolean).join(' – ')}`}
                </p>

                <p className="text-xs text-[#929BAA] mt-3 line-clamp-2 leading-relaxed">
                  {exp.aiSummary || exp.situation || exp.rawDescription || 'No description added yet.'}
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-[#222A36] flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5 min-w-0">
                  {(exp.skills || []).slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 text-[10px] rounded bg-[#0E1219] text-[#929BAA] border border-[#222A36]"
                    >
                      {s}
                    </span>
                  ))}
                  {(exp.skills || []).length > 3 && (
                    <span className="text-[10px] text-[#5A6577] self-center">+{exp.skills.length - 3}</span>
                  )}
                </div>
                <span className="text-[11px] text-[#438DFF] font-medium shrink-0 group-hover:translate-x-0.5 transition-transform">
                  Open →
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 10. MODULE C: STORY INTELLIGENCE
 * ============================================================================ */

function StoryIntelligenceView({
  experiences,
  initialExperienceId,
  onUpdateExperience,
  onUseInStudio,
  notify,
}) {
  const [selectedId, setSelectedId] = useState(initialExperienceId || experiences[0]?.id || '');
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [followUpQuestions, setFollowUpQuestions] = useState([]);
  const [followUpAnswers, setFollowUpAnswers] = useState({});

  useEffect(() => {
    if (initialExperienceId && experiences.some((e) => e.id === initialExperienceId)) {
      setSelectedId(initialExperienceId);
    } else if (!experiences.some((e) => e.id === selectedId) && experiences.length > 0) {
      setSelectedId(experiences[0].id);
    }
  }, [initialExperienceId, experiences, selectedId]);

  const experience = useMemo(
    () => experiences.find((e) => e.id === selectedId) || null,
    [experiences, selectedId]
  );

  useEffect(() => {
    setFollowUpQuestions(experience?.followUpQuestions || []);
    setFollowUpAnswers({});
  }, [experience?.id]);

  const handleRunAnalysis = async () => {
    if (!experience) return;
    setAnalyzing(true);
    try {
      const [analysis, questions] = await Promise.all([
        aiService.analyzeExperience(experience),
        aiService.generateFollowUpQuestions(experience),
      ]);
      const updated = {
        ...experience,
        aiAnalysis: analysis,
        followUpQuestions: questions,
        updatedAt: new Date().toISOString(),
      };
      onUpdateExperience(updated, `Analyzed "${experience.title}" in Story Intelligence`);
      setFollowUpQuestions(questions);
      notify('Story Intelligence analysis complete.', 'success');
    } catch (err) {
      notify(err.message || 'Analysis failed.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRefreshQuestions = async () => {
    if (!experience) return;
    setLoadingQuestions(true);
    try {
      const questions = await aiService.generateFollowUpQuestions(experience);
      setFollowUpQuestions(questions);
      onUpdateExperience({ ...experience, followUpQuestions: questions });
      notify('Generated fresh follow-up questions.', 'success');
    } catch (err) {
      notify(err.message || 'Could not generate questions.', 'error');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSaveSummary = () => {
    if (!experience?.aiAnalysis?.professionalSummary) return;
    const updated = {
      ...experience,
      aiSummary: experience.aiAnalysis.professionalSummary,
      updatedAt: new Date().toISOString(),
    };
    onUpdateExperience(updated, `Updated summary for "${experience.title}"`);
    notify('Professional summary saved to experience.', 'success');
  };

  const handleIncorporateAnswer = (q) => {
    const answerText = (followUpAnswers[q.id] || '').trim();
    if (!answerText || !experience) return;

    const validFields = ['situation', 'challenge', 'task', 'actions', 'decisions', 'obstacles', 'results', 'lessons'];
    const field = validFields.includes(q.targetField) ? q.targetField : 'actions';
    const existing = experience[field] || '';
    const merged = existing ? `${existing}\n\n${answerText}` : answerText;

    const updated = {
      ...experience,
      [field]: merged,
      updatedAt: new Date().toISOString(),
    };
    updated.completeness = calculateCompleteness(updated);
    onUpdateExperience(updated, `Enriched ${field} on "${experience.title}"`);
    setFollowUpAnswers((prev) => ({ ...prev, [q.id]: '' }));
    notify(`Added your response to "${field}" and updated completeness.`, 'success');
  };

  if (experiences.length === 0) {
    return (
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-12 text-center">
        <Sparkles className="w-8 h-8 text-[#438DFF] mx-auto mb-3" />
        <h2 className="text-base font-semibold text-[#F1F4F9]">No Experiences to Analyze</h2>
        <p className="text-xs text-[#929BAA] mt-1">Add an experience in My Archive first to run Story Intelligence.</p>
      </div>
    );
  }

  const analysis = experience?.aiAnalysis;
  const comp = experience?.completeness || { score: 0, presentFields: [], missingFields: [], status: 'Needs Detail' };

  return (
    <div className="space-y-6">
      {/* Header & Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#222A36]">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Story Intelligence</p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Diagnostic Story Analysis</h1>
          <p className="text-sm text-[#929BAA] mt-1">
            Deconstruct an experience, surface missing context, and sharpen credibility without inventing facts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="bg-[#131923] border border-[#222A36] rounded-md px-3 py-2 text-xs text-[#F1F4F9] max-w-xs outline-none focus:border-[#438DFF]"
          >
            {experiences.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} ({e.completeness?.score || 0}%)
              </option>
            ))}
          </select>

          <button
            onClick={handleRunAnalysis}
            disabled={analyzing}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-50 text-white rounded-md transition-colors"
          >
            {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {analyzing ? 'Analyzing Story...' : analysis ? 'Re-Run Analysis' : 'Run In-Depth Analysis'}
          </button>

          {experience && (
            <button
              onClick={() => onUseInStudio(experience.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#131923] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
            >
              <Mic className="w-3.5 h-3.5 text-[#438DFF]" />
              Draft Answer
            </button>
          )}
        </div>
      </div>

      {/* Transparent Completeness Card */}
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-lg bg-[#0E1219] border border-[#222A36] flex flex-col items-center justify-center shrink-0">
              <span className="text-lg font-semibold text-[#F1F4F9] tabular-nums">{comp.score}%</span>
              <span className="text-[9px] uppercase tracking-wider text-[#929BAA]">Ready</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-[#F1F4F9]">{experience?.title}</h2>
                <CompletenessBadge completeness={comp} />
              </div>
              <p className="text-xs text-[#929BAA] mt-1 leading-relaxed">
                {analysis?.completenessExplanation ||
                  (comp.missingFields.length > 0
                    ? `Currently missing ${comp.missingFields.join(', ')}. Answer follow-up questions below to strengthen this story.`
                    : 'All core narrative dimensions are documented.')}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 pt-4 border-t border-[#222A36]">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#2E9E6B] font-medium mb-2">
              Documented Elements ({comp.presentFields.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {comp.presentFields.map((f) => (
                <span key={f} className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded bg-[#2E9E6B]/10 border border-[#2E9E6B]/25 text-[#2E9E6B]">
                  <Check className="w-3 h-3" /> {f}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#D99B26] font-medium mb-2">
              Missing or Thin Elements ({comp.missingFields.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {comp.missingFields.length === 0 ? (
                <span className="text-xs text-[#929BAA]">None — story is well-rounded.</span>
              ) : (
                comp.missingFields.map((f) => (
                  <span key={f} className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded bg-[#D99B26]/10 border border-[#D99B26]/25 text-[#D99B26]">
                    <AlertCircle className="w-3 h-3" /> {f}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Output or Prompt */}
      {!analysis ? (
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-10 text-center">
          <Sparkles className="w-7 h-7 text-[#438DFF] mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-[#F1F4F9]">Ready for In-Depth Analysis</h3>
          <p className="text-xs text-[#929BAA] mt-1 max-w-md mx-auto leading-relaxed">
            Run Story Intelligence to extract a 9-part editorial breakdown, detect vague claims, uncover transferable skills, and generate clarifying follow-up questions.
          </p>
          <button
            onClick={handleRunAnalysis}
            disabled={analyzing}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-50 text-white rounded-md"
          >
            {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {analyzing ? 'Analyzing...' : 'Analyze Experience Now'}
          </button>
        </div>
      ) : (
        <>
          {/* Concise Professional Summary */}
          <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#438DFF] font-medium mb-1">
                AI-Synthesized Professional Summary
              </div>
              <p className="text-sm text-[#F1F4F9] leading-relaxed">{analysis.professionalSummary}</p>
            </div>
            <button
              onClick={handleSaveSummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md shrink-0"
            >
              <Save className="w-3.5 h-3.5 text-[#438DFF]" />
              Save to Experience
            </button>
          </div>

          {/* 9-Part Breakdown */}
          <div>
            <h2 className="text-xs uppercase tracking-wider text-[#929BAA] font-semibold mb-3">
              9-Part Editorial Breakdown
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {[
                ['1. Situation', analysis.breakdown.situation],
                ['2. Challenge', analysis.breakdown.challenge],
                ['3. Task', analysis.breakdown.task],
                ['4. Action', analysis.breakdown.action],
                ['5. Result', analysis.breakdown.result],
                ['6. Skills Demonstrated', (analysis.breakdown.skills || []).join(', ')],
                ['7. Decisions & Trade-offs', analysis.breakdown.decisions],
                ['8. Impact & Significance', analysis.breakdown.impact],
                ['9. Lessons Learned', analysis.breakdown.lessons],
              ].map(([title, content]) => (
                <div key={title} className="bg-[#131923] border border-[#222A36] rounded-lg p-4">
                  <div className="text-xs font-semibold text-[#438DFF] mb-1.5">{title}</div>
                  <p className="text-xs text-[#F1F4F9] leading-relaxed">{content || 'Not yet specified.'}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Diagnostic Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5 space-y-4">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D99B26] mb-2">
                  Missing Information
                </h3>
                <ul className="space-y-1.5 text-xs text-[#F1F4F9]">
                  {(analysis.missingInfo || []).length === 0 ? (
                    <li className="text-[#929BAA]">No major gaps flagged.</li>
                  ) : (
                    analysis.missingInfo.map((m, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#D99B26] mt-0.5">•</span>
                        <span>{m}</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#222A36]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D99B26] mb-2">
                  Vague or Unsupported Claims
                </h3>
                <ul className="space-y-1.5 text-xs text-[#F1F4F9]">
                  {(analysis.vagueClaims || []).length === 0 ? (
                    <li className="text-[#929BAA]">Your claims appear well-grounded.</li>
                  ) : (
                    analysis.vagueClaims.map((v, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#D99B26] mt-0.5">•</span>
                        <span>{v}</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#222A36]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#438DFF] mb-2">
                  Opportunities for Specific Examples
                </h3>
                <ul className="space-y-1.5 text-xs text-[#F1F4F9]">
                  {(analysis.exampleOpportunities || []).map((o, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#438DFF] mt-0.5">•</span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5 space-y-4">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2E9E6B] mb-2">
                  Transferable Skills
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {(analysis.transferableSkills || []).map((s, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 text-xs rounded bg-[#0E1219] border border-[#222A36] text-[#F1F4F9]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#222A36]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#929BAA] mb-2.5">
                  Alternative Ways to Frame This Story
                </h3>
                <div className="space-y-2.5">
                  {(analysis.alternativeFramings || []).map((f, i) => (
                    <div key={i} className="p-3 rounded bg-[#0E1219] border border-[#222A36]">
                      <div className="text-xs font-medium text-[#F1F4F9]">{f.angle}</div>
                      <p className="text-xs text-[#929BAA] mt-1 leading-relaxed">{f.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Interactive Follow-Up Q&A */}
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-[#F1F4F9]">Clarifying Follow-Up Questions</h2>
            <p className="text-xs text-[#929BAA] mt-0.5">
              Answer any question below to incorporate real details directly into your saved experience.
            </p>
          </div>
          <button
            onClick={handleRefreshQuestions}
            disabled={loadingQuestions}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingQuestions ? 'animate-spin' : ''}`} />
            {followUpQuestions.length ? 'Refresh Questions' : 'Generate Questions'}
          </button>
        </div>

        {followUpQuestions.length === 0 ? (
          <p className="text-xs text-[#929BAA]">
            Run an analysis or click "Generate Questions" to get targeted prompts for this experience.
          </p>
        ) : (
          <div className="space-y-4">
            {followUpQuestions.map((q) => (
              <div key={q.id} className="p-4 rounded-md bg-[#0E1219] border border-[#222A36] space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-[#F1F4F9]">{q.question}</p>
                  <span className="px-2 py-0.5 text-[10px] uppercase rounded bg-[#131923] border border-[#222A36] text-[#929BAA] shrink-0">
                    {q.targetField}
                  </span>
                </div>
                <p className="text-xs text-[#929BAA]">{q.whyItMatters}</p>
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={followUpAnswers[q.id] || ''}
                    onChange={(e) => setFollowUpAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Type your authentic recollection here..."
                    className="flex-1 bg-[#131923] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-xs text-[#F1F4F9] placeholder-[#5A6577] outline-none"
                  />
                  <button
                    onClick={() => handleIncorporateAnswer(q)}
                    disabled={!(followUpAnswers[q.id] || '').trim()}
                    className="px-3.5 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-40 text-white rounded-md transition-colors shrink-0"
                  >
                    Incorporate into Story
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 11. MODULE D: INTERVIEW STUDIO
 * ============================================================================ */

function InterviewStudioView({
  experiences,
  interviewAnswers,
  initialExperienceId,
  onSaveAnswer,
  onDeleteAnswer,
  notify,
}) {
  const [question, setQuestion] = useState(SAMPLE_QUESTIONS[0]);
  const [selectedExpId, setSelectedExpId] = useState(initialExperienceId || experiences[0]?.id || '');
  const [format, setFormat] = useState('STAR');
  const [length, setLength] = useState('Standard');
  const [targetRole, setTargetRole] = useState('Software Engineer');

  const [recommending, setRecommending] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [generating, setGenerating] = useState(false);

  const [draftText, setDraftText] = useState('');
  const [breakdown, setBreakdown] = useState([]);
  const [keyPoints, setKeyPoints] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [activeTab, setActiveTab] = useState('breakdown');
  const [editingAnswerId, setEditingAnswerId] = useState(null);

  useEffect(() => {
    if (initialExperienceId && experiences.some((e) => e.id === initialExperienceId)) {
      setSelectedExpId(initialExperienceId);
    } else if (!experiences.some((e) => e.id === selectedExpId) && experiences.length > 0) {
      setSelectedExpId(experiences[0].id);
    }
  }, [initialExperienceId, experiences, selectedExpId]);

  const selectedExperience = useMemo(
    () => experiences.find((e) => e.id === selectedExpId) || null,
    [experiences, selectedExpId]
  );

  const handleRecommend = async () => {
    if (!question.trim() || experiences.length === 0) return;
    setRecommending(true);
    try {
      const rec = await aiService.recommendExperience(question.trim(), experiences);
      if (experiences.some((e) => e.id === rec.recommendedExperienceId)) {
        setSelectedExpId(rec.recommendedExperienceId);
      }
      setRecommendation(rec);
      notify('Recommended the strongest matching experience from your archive.', 'success');
    } catch (err) {
      notify(err.message || 'Could not recommend experience.', 'error');
    } finally {
      setRecommending(false);
    }
  };

  const handleGenerate = async () => {
    if (!question.trim()) {
      notify('Please enter an interview question first.', 'warning');
      return;
    }
    if (!selectedExperience) {
      notify('Please select an experience from your archive.', 'warning');
      return;
    }
    setGenerating(true);
    try {
      const res = await aiService.generateInterviewAnswer({
        question: question.trim(),
        experience: selectedExperience,
        format,
        length,
        targetRole: targetRole.trim(),
      });
      setDraftText(res.response || '');
      setBreakdown(res.structureBreakdown || []);
      setKeyPoints(res.keyPointsToEmphasize || []);
      setSuggestions(res.suggestedImprovements || []);
      setEditingAnswerId(null);
      notify('Answer drafted strictly from your experience record.', 'success');
    } catch (err) {
      notify(err.message || 'Answer generation failed.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!draftText.trim()) return;
    try {
      await navigator.clipboard.writeText(draftText);
      notify('Copied answer to clipboard.', 'success');
    } catch {
      notify('Clipboard access unavailable. Select and copy manually.', 'warning');
    }
  };

  const handleSave = () => {
    if (!draftText.trim() || !selectedExperience) {
      notify('Generate or write an answer before saving.', 'warning');
      return;
    }
    const record = {
      id: editingAnswerId || `ans-${Date.now()}`,
      question: question.trim(),
      experienceId: selectedExperience.id,
      targetRole: targetRole.trim(),
      answerFormat: format,
      answerLength: length,
      generatedResponse: draftText,
      editedResponse: draftText,
      breakdown,
      keyPoints,
      suggestions,
      createdAt: new Date().toISOString(),
    };
    onSaveAnswer(record, Boolean(editingAnswerId));
    setEditingAnswerId(record.id);
    notify(editingAnswerId ? 'Saved changes to answer.' : 'Answer saved to Interview Studio.', 'success');
  };

  const handleLoadSaved = (ans) => {
    setQuestion(ans.question);
    setSelectedExpId(ans.experienceId);
    setFormat(ans.answerFormat);
    setLength(ans.answerLength);
    setTargetRole(ans.targetRole || '');
    setDraftText(ans.editedResponse || ans.generatedResponse || '');
    setBreakdown(
      Array.isArray(ans.breakdown)
        ? ans.breakdown
        : Object.entries(ans.breakdown || {}).map(([section, summary]) => ({ section, summary }))
    );
    setKeyPoints(ans.keyPoints || []);
    setSuggestions(ans.suggestions || []);
    setEditingAnswerId(ans.id);
  };

  const timing = estimateSpeakingTime(draftText);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-[#222A36]">
        <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Interview Studio</p>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Behavioral Answer Workspace</h1>
        <p className="text-sm text-[#929BAA] mt-1">
          Shape authentic, spoken responses grounded strictly in your saved experiences—never invented achievements.
        </p>
      </div>

      {/* Split-Pane Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Controls (5 cols) */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5 space-y-4">
            {/* Question */}
            <div>
              <label className="block text-xs font-medium text-[#929BAA] mb-1.5">Interview Question</label>
              <textarea
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Paste or type any behavioral interview question..."
                className="w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-sm text-[#F1F4F9] outline-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {SAMPLE_QUESTIONS.slice(0, 3).map((sq, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setQuestion(sq)}
                    className="text-[11px] px-2 py-1 rounded bg-[#0E1219] hover:bg-[#1A2230] border border-[#222A36] text-[#929BAA] hover:text-[#F1F4F9] text-left transition-colors truncate max-w-full"
                  >
                    {sq.slice(0, 46)}…
                  </button>
                ))}
              </div>
            </div>

            {/* Experience Picker + AI Recommend */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[#929BAA]">Source Experience</label>
                <button
                  type="button"
                  onClick={handleRecommend}
                  disabled={recommending || experiences.length === 0}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#438DFF] hover:underline disabled:opacity-40"
                >
                  {recommending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  AI Recommend Best Story
                </button>
              </div>
              <select
                value={selectedExpId}
                onChange={(e) => {
                  setSelectedExpId(e.target.value);
                  setRecommendation(null);
                }}
                className="w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-xs text-[#F1F4F9] outline-none"
              >
                {experiences.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title} ({e.category})
                  </option>
                ))}
              </select>
              {recommendation && (
                <div className="mt-2 p-2.5 rounded bg-[#438DFF]/10 border border-[#438DFF]/25 text-[11px] text-[#F1F4F9] leading-relaxed">
                  <span className="font-medium text-[#438DFF]">AI Recommendation: </span>
                  {recommendation.rationale}
                  {recommendation.caveat && <div className="text-[#D99B26] mt-1">Note: {recommendation.caveat}</div>}
                </div>
              )}
            </div>

            {/* Structure */}
            <div>
              <label className="block text-xs font-medium text-[#929BAA] mb-1.5">Answer Structure</label>
              <div className="grid grid-cols-2 gap-2">
                {ANSWER_FORMATS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormat(f.id)}
                    className={`p-2.5 rounded-md border text-left transition-colors ${
                      format === f.id
                        ? 'bg-[#438DFF]/15 border-[#438DFF] text-[#F1F4F9]'
                        : 'bg-[#0E1219] border-[#222A36] text-[#929BAA] hover:text-[#F1F4F9]'
                    }`}
                  >
                    <div className="text-xs font-semibold">{f.label}</div>
                    <div className="text-[10px] text-[#929BAA] mt-0.5">{f.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Length */}
            <div>
              <label className="block text-xs font-medium text-[#929BAA] mb-1.5">Target Length</label>
              <div className="grid grid-cols-3 gap-2">
                {ANSWER_LENGTHS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLength(l.id)}
                    className={`p-2 rounded-md border text-center transition-colors ${
                      length === l.id
                        ? 'bg-[#438DFF]/15 border-[#438DFF] text-[#F1F4F9]'
                        : 'bg-[#0E1219] border-[#222A36] text-[#929BAA] hover:text-[#F1F4F9]'
                    }`}
                  >
                    <div className="text-xs font-medium">{l.label}</div>
                    <div className="text-[10px] text-[#929BAA]">{l.duration}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Target Role */}
            <div>
              <label className="block text-xs font-medium text-[#929BAA] mb-1.5">Target Role or Industry</label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Product Manager, FinTech"
                className="w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-xs text-[#F1F4F9] outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating || !selectedExperience}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-50 text-white rounded-md transition-colors"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              {generating ? 'Drafting Grounded Answer...' : 'Generate Answer'}
            </button>
          </div>
        </div>

        {/* Right Workspace (7 cols) */}
        <div className="xl:col-span-7 space-y-4">
          <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#222A36]">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[#F1F4F9]">Answer Editor</span>
                <span className="text-[11px] text-[#929BAA] tabular-nums">
                  {timing.words} words · {timing.label} speaking time
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  disabled={!draftText.trim()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#929BAA] hover:text-[#F1F4F9] bg-[#0E1219] border border-[#222A36] rounded-md disabled:opacity-40"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={generating || !selectedExperience}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#929BAA] hover:text-[#F1F4F9] bg-[#0E1219] border border-[#222A36] rounded-md disabled:opacity-40"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} /> Regenerate
                </button>
                <button
                  onClick={handleSave}
                  disabled={!draftText.trim()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md disabled:opacity-40"
                >
                  <Save className="w-3.5 h-3.5" /> {editingAnswerId ? 'Update' : 'Save Answer'}
                </button>
              </div>
            </div>

            <textarea
              rows={11}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Configure your question and story on the left, then click Generate Answer. You can freely edit every word here."
              className="w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md p-4 text-sm text-[#F1F4F9] leading-relaxed outline-none resize-y"
            />

            {/* Supporting Tabs */}
            <div className="mt-4 pt-3 border-t border-[#222A36]">
              <div className="flex flex-wrap gap-4 border-b border-[#222A36] mb-3">
                {[
                  ['breakdown', 'Structure Breakdown'],
                  ['keypoints', 'Key Points'],
                  ['improvements', 'Suggestions'],
                  ['reference', 'Original Story Reference'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`pb-2 text-xs font-medium border-b-2 transition-colors ${
                      activeTab === id
                        ? 'border-[#438DFF] text-[#F1F4F9]'
                        : 'border-transparent text-[#929BAA] hover:text-[#F1F4F9]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {activeTab === 'breakdown' && (
                <div className="space-y-2">
                  {breakdown.length === 0 ? (
                    <p className="text-xs text-[#929BAA]">Generate an answer to see its structural breakdown.</p>
                  ) : (
                    breakdown.map((b, i) => (
                      <div key={i} className="p-2.5 rounded bg-[#0E1219] border border-[#222A36] text-xs">
                        <span className="font-semibold text-[#438DFF]">{b.section}: </span>
                        <span className="text-[#F1F4F9]">{b.summary}</span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'keypoints' && (
                <ul className="space-y-1.5 text-xs text-[#F1F4F9]">
                  {keyPoints.length === 0 ? (
                    <li className="text-[#929BAA]">No key points yet.</li>
                  ) : (
                    keyPoints.map((k, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2E9E6B] mt-0.5 shrink-0" />
                        <span>{k}</span>
                      </li>
                    ))
                  )}
                </ul>
              )}

              {activeTab === 'improvements' && (
                <ul className="space-y-1.5 text-xs text-[#F1F4F9]">
                  {suggestions.length === 0 ? (
                    <li className="text-[#929BAA]">No improvement suggestions yet.</li>
                  ) : (
                    suggestions.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Lightbulb className="w-3.5 h-3.5 text-[#D99B26] mt-0.5 shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))
                  )}
                </ul>
              )}

              {activeTab === 'reference' && selectedExperience && (
                <div className="p-3 rounded bg-[#0E1219] border border-[#222A36] text-xs space-y-2 max-h-48 overflow-y-auto">
                  <div className="font-semibold text-[#F1F4F9]">{selectedExperience.title}</div>
                  {selectedExperience.situation && (
                    <div><span className="text-[#929BAA]">Situation:</span> {selectedExperience.situation}</div>
                  )}
                  {selectedExperience.actions && (
                    <div><span className="text-[#929BAA]">Actions:</span> {selectedExperience.actions}</div>
                  )}
                  {selectedExperience.decisions && (
                    <div><span className="text-[#929BAA]">Decisions:</span> {selectedExperience.decisions}</div>
                  )}
                  {selectedExperience.results && (
                    <div><span className="text-[#929BAA]">Results:</span> {selectedExperience.results}</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Saved Answers List */}
          <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
            <h2 className="text-sm font-semibold text-[#F1F4F9] mb-3">
              Saved Interview Answers ({interviewAnswers.length})
            </h2>
            {interviewAnswers.length === 0 ? (
              <p className="text-xs text-[#929BAA]">Saved answers will appear here so you can compare versions across questions.</p>
            ) : (
              <div className="space-y-2.5">
                {interviewAnswers.map((ans) => {
                  const exp = experiences.find((e) => e.id === ans.experienceId);
                  return (
                    <div
                      key={ans.id}
                      className={`p-3.5 rounded-md border flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors ${
                        editingAnswerId === ans.id
                          ? 'bg-[#438DFF]/10 border-[#438DFF]/50'
                          : 'bg-[#0E1219] border-[#222A36]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#F1F4F9] truncate">{ans.question}</div>
                        <div className="text-[11px] text-[#929BAA] mt-0.5 flex flex-wrap items-center gap-2">
                          <span>{exp?.title || 'Deleted experience'}</span>
                          <span>·</span>
                          <span>{ans.answerFormat}</span>
                          <span>·</span>
                          <span>{ans.answerLength}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleLoadSaved(ans)}
                          className="px-2.5 py-1 text-[11px] font-medium bg-[#131923] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded"
                        >
                          Load
                        </button>
                        <button
                          onClick={() => onDeleteAnswer(ans.id)}
                          className="p-1.5 text-[#929BAA] hover:text-red-400"
                          title="Delete saved answer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 12. MODULE E: STORY MAP (COMPETENCY INTELLIGENCE & INTERACTIVE GRAPH)
 * ============================================================================ */

function StoryMapView({
  experiences,
  competencies,
  onUpdateCompetencies,
  onOpenExperience,
  notify,
}) {
  const [selectedCompId, setSelectedCompId] = useState(competencies[0]?.id || '');
  const [scanning, setScanning] = useState(false);
  const [manualExpId, setManualExpId] = useState('');

  const selectedComp = useMemo(
    () => competencies.find((c) => c.id === selectedCompId) || competencies[0],
    [competencies, selectedCompId]
  );

  // Analytics strip
  const insights = useMemo(() => {
    const expUsage = {};
    experiences.forEach((e) => (expUsage[e.id] = 0));
    competencies.forEach((c) => {
      c.links.forEach((l) => {
        if (expUsage[l.experienceId] !== undefined) expUsage[l.experienceId]++;
      });
    });

    const sortedByUse = [...experiences].sort((a, b) => (expUsage[b.id] || 0) - (expUsage[a.id] || 0));
    const limitedComps = competencies.filter((c) => c.links.filter((l) => l.status === 'confirmed').length === 0);
    const unusedExps = experiences.filter((e) => (expUsage[e.id] || 0) <= 1);

    return {
      expUsage,
      strongest: sortedByUse.slice(0, 2),
      limitedComps,
      unusedExps,
    };
  }, [experiences, competencies]);

  const handleScanArchive = async () => {
    if (experiences.length === 0) return;
    setScanning(true);
    try {
      const suggestions = await aiService.analyzeCompetencies(experiences, competencies);
      let addedCount = 0;
      const next = competencies.map((comp) => {
        const matching = suggestions.filter((s) => s.competencyId === comp.id);
        if (matching.length === 0) return comp;
        const newLinks = [...comp.links];
        for (const m of matching) {
          const exists = newLinks.some((l) => l.experienceId === m.experienceId);
          const validExp = experiences.some((e) => e.id === m.experienceId);
          if (!exists && validExp) {
            newLinks.push({
              experienceId: m.experienceId,
              status: 'suggested',
              rationale: `AI Suggestion: ${m.rationale}`,
            });
            addedCount++;
          }
        }
        return { ...comp, links: newLinks };
      });
      onUpdateCompetencies(next, `Scanned archive and found ${addedCount} new competency suggestions`);
      notify(
        addedCount > 0
          ? `Added ${addedCount} AI-suggested competency links for your review.`
          : 'No new competency links found beyond what is already mapped.',
        'success'
      );
    } catch (err) {
      notify(err.message || 'Competency scan failed.', 'error');
    } finally {
      setScanning(false);
    }
  };

  const handleConfirmLink = (compId, expId) => {
    const next = competencies.map((c) =>
      c.id === compId
        ? {
            ...c,
            links: c.links.map((l) => (l.experienceId === expId ? { ...l, status: 'confirmed' } : l)),
          }
        : c
    );
    const compName = competencies.find((c) => c.id === compId)?.name;
    onUpdateCompetencies(next, `Confirmed ${compName} link`);
    notify(`Confirmed ${compName} competency.`, 'success');
  };

  const handleDismissLink = (compId, expId) => {
    const next = competencies.map((c) =>
      c.id === compId ? { ...c, links: c.links.filter((l) => l.experienceId !== expId) } : c
    );
    onUpdateCompetencies(next);
    notify('Removed competency link.', 'success');
  };

  const handleManualLink = () => {
    if (!manualExpId || !selectedComp) return;
    if (selectedComp.links.some((l) => l.experienceId === manualExpId)) {
      notify('This experience is already linked.', 'warning');
      return;
    }
    const next = competencies.map((c) =>
      c.id === selectedComp.id
        ? {
            ...c,
            links: [
              ...c.links,
              { experienceId: manualExpId, status: 'confirmed', rationale: 'Manually confirmed by you.' },
            ],
          }
        : c
    );
    onUpdateCompetencies(next, `Linked experience to ${selectedComp.name}`);
    setManualExpId('');
    notify(`Linked experience to ${selectedComp.name}.`, 'success');
  };

  const linkedRecords = (selectedComp?.links || [])
    .map((link) => ({
      ...link,
      experience: experiences.find((e) => e.id === link.experienceId),
    }))
    .filter((item) => Boolean(item.experience));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#222A36]">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Story Map</p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Competency Architecture</h1>
          <p className="text-sm text-[#929BAA] mt-1">
            Visualize which stories prove each competency. AI suggestions stay clearly separated until you confirm them.
          </p>
        </div>
        <button
          onClick={handleScanArchive}
          disabled={scanning || experiences.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-50 text-white rounded-md transition-colors shrink-0"
        >
          {scanning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          {scanning ? 'Scanning Archive...' : 'Scan Archive for AI Suggestions'}
        </button>
      </div>

      {/* Analytical Insights Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#929BAA]">Strongest Anchor Story</div>
          <div className="text-xs font-semibold text-[#F1F4F9] mt-1.5 truncate">
            {insights.strongest[0]?.title || 'None yet'}
          </div>
          <div className="text-[11px] text-[#438DFF] mt-0.5 tabular-nums">
            {insights.expUsage[insights.strongest[0]?.id] || 0} competencies linked
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#929BAA]">Limited Evidence</div>
          <div className="text-xs font-semibold text-[#F1F4F9] mt-1.5 tabular-nums">
            {insights.limitedComps.length} competencies
          </div>
          <div className="text-[11px] text-[#D99B26] mt-0.5 truncate">
            {insights.limitedComps.slice(0, 2).map((c) => c.name).join(', ') || 'Full coverage'}
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#929BAA]">Frequently Reused</div>
          <div className="text-xs font-semibold text-[#F1F4F9] mt-1.5 truncate">
            {insights.strongest[1]?.title || insights.strongest[0]?.title || '—'}
          </div>
          <div className="text-[11px] text-[#929BAA] mt-0.5">Consider rotating examples</div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#929BAA]">Diversification Opportunity</div>
          <div className="text-xs font-semibold text-[#F1F4F9] mt-1.5 truncate">
            {insights.unusedExps[0]?.title || 'Well balanced'}
          </div>
          <div className="text-[11px] text-[#2E9E6B] mt-0.5">
            {insights.unusedExps.length} underutilized {insights.unusedExps.length === 1 ? 'story' : 'stories'}
          </div>
        </div>
      </div>

      {/* Interactive Competency Grid + Relationship Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 15 Competency Cards (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {competencies.map((comp) => {
            const confirmed = comp.links.filter((l) => l.status === 'confirmed').length;
            const suggested = comp.links.filter((l) => l.status === 'suggested').length;
            const isSelected = selectedComp?.id === comp.id;

            return (
              <button
                key={comp.id}
                onClick={() => setSelectedCompId(comp.id)}
                className={`p-3.5 rounded-lg border text-left transition-all ${
                  isSelected
                    ? 'bg-[#438DFF]/12 border-[#438DFF] shadow-sm'
                    : 'bg-[#131923] border-[#222A36] hover:border-[#364459]'
                }`}
              >
                <div className="text-[10px] uppercase tracking-wider text-[#929BAA]">{comp.category}</div>
                <div className="text-xs font-semibold text-[#F1F4F9] mt-1">{comp.name}</div>
                <div className="flex items-center gap-2 mt-3 text-[11px] tabular-nums">
                  <span className={confirmed > 0 ? 'text-[#2E9E6B] font-medium' : 'text-[#5A6577]'}>
                    {confirmed} confirmed
                  </span>
                  {suggested > 0 && <span className="text-[#D99B26]">+{suggested} AI</span>}
                </div>
                <div className="mt-2 h-1 w-full bg-[#0E1219] rounded-full overflow-hidden flex">
                  <div
                    style={{ width: `${Math.min(100, confirmed * 33)}%` }}
                    className="h-full bg-[#2E9E6B]"
                  />
                  <div
                    style={{ width: `${Math.min(100, suggested * 33)}%` }}
                    className="h-full bg-[#D99B26]/80"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Competency Inspector & SVG Connection Diagram (5 cols) */}
        <div className="lg:col-span-5 bg-[#131923] border border-[#222A36] rounded-lg p-5 flex flex-col justify-between space-y-5">
          {selectedComp && (
            <>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#438DFF] font-medium">
                  {selectedComp.category}
                </div>
                <h2 className="text-lg font-semibold text-[#F1F4F9] mt-0.5">{selectedComp.name}</h2>
                <p className="text-xs text-[#929BAA] mt-1 leading-relaxed">{selectedComp.description}</p>

                {/* Crisp Editorial SVG Relationship Map */}
                <div className="mt-4 bg-[#0E1219] border border-[#222A36] rounded-md p-3">
                  <svg viewBox="0 0 360 130" className="w-full h-32">
                    {/* Center Competency Node */}
                    <rect x="115" y="10" width="130" height="30" rx="5" fill="#131923" stroke="#438DFF" strokeWidth="1.2" />
                    <text x="180" y="29" textAnchor="middle" fill="#F1F4F9" fontSize="10" fontWeight="600">
                      {selectedComp.name}
                    </text>

                    {linkedRecords.length === 0 ? (
                      <text x="180" y="88" textAnchor="middle" fill="#5A6577" fontSize="10">
                        No linked experiences yet
                      </text>
                    ) : (
                      linkedRecords.slice(0, 4).map((item, idx, arr) => {
                        const spacing = 340 / arr.length;
                        const cx = 10 + spacing * idx + spacing / 2;
                        const isConfirmed = item.status === 'confirmed';
                        return (
                          <g key={item.experienceId}>
                            <line
                              x1="180"
                              y1="40"
                              x2={cx}
                              y2="84"
                              stroke={isConfirmed ? '#2E9E6B' : '#D99B26'}
                              strokeWidth="1.2"
                              strokeDasharray={isConfirmed ? undefined : '4 3'}
                            />
                            <rect
                              x={cx - 38}
                              y="84"
                              width="76"
                              height="32"
                              rx="4"
                              fill="#131923"
                              stroke={isConfirmed ? '#2E9E6B' : '#D99B26'}
                              strokeWidth="1"
                            />
                            <text x={cx} y="103" textAnchor="middle" fill="#F1F4F9" fontSize="8.5">
                              {item.experience.title.slice(0, 12)}…
                            </text>
                          </g>
                        );
                      })
                    )}
                  </svg>
                </div>

                {/* Linked Experiences List */}
                <div className="mt-4 space-y-2.5">
                  {linkedRecords.length === 0 ? (
                    <div className="p-4 rounded-md bg-[#0E1219] border border-[#222A36] text-xs text-[#929BAA] text-center">
                      No experiences mapped to {selectedComp.name} yet. Link one below or run an AI scan.
                    </div>
                  ) : (
                    linkedRecords.map((item) => (
                      <div key={item.experienceId} className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            onClick={() => onOpenExperience(item.experience.id)}
                            className="text-xs font-semibold text-[#F1F4F9] hover:text-[#438DFF] text-left"
                          >
                            {item.experience.title}
                          </button>
                          {item.status === 'confirmed' ? (
                            <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-[#2E9E6B]/15 border border-[#2E9E6B]/30 text-[#2E9E6B] shrink-0">
                              Confirmed
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-[#D99B26]/10 border border-dashed border-[#D99B26]/60 text-[#D99B26] shrink-0">
                              AI Suggested
                            </span>
                          )}
                        </div>
                        {item.rationale && (
                          <p className="text-[11px] text-[#929BAA] mt-1.5 leading-relaxed">{item.rationale}</p>
                        )}
                        <div className="flex items-center gap-2 mt-2.5">
                          {item.status === 'suggested' && (
                            <button
                              onClick={() => handleConfirmLink(selectedComp.id, item.experienceId)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#2E9E6B]/20 hover:bg-[#2E9E6B]/30 text-[#2E9E6B] rounded"
                            >
                              <Check className="w-3 h-3" /> Confirm
                            </button>
                          )}
                          <button
                            onClick={() => handleDismissLink(selectedComp.id, item.experienceId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] text-[#929BAA] hover:text-red-400 bg-[#131923] border border-[#222A36] rounded"
                          >
                            <X className="w-3 h-3" /> {item.status === 'suggested' ? 'Dismiss' : 'Unlink'}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Manual Link Control */}
              <div className="pt-4 border-t border-[#222A36]">
                <label className="block text-[11px] font-medium text-[#929BAA] mb-1.5">
                  Manually Link Experience to {selectedComp.name}
                </label>
                <div className="flex gap-2">
                  <select
                    value={manualExpId}
                    onChange={(e) => setManualExpId(e.target.value)}
                    className="flex-1 bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-2 text-xs text-[#F1F4F9] outline-none"
                  >
                    <option value="">Select an experience...</option>
                    {experiences
                      .filter((e) => !selectedComp.links.some((l) => l.experienceId === e.id))
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.title}
                        </option>
                      ))}
                  </select>
                  <button
                    onClick={handleManualLink}
                    disabled={!manualExpId}
                    className="px-3 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-40 text-white rounded-md"
                  >
                    Link
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 13. MODULE F: PRACTICE ROOM
 * ============================================================================ */

function PracticeRoomView({ competencies, practiceSessions, onSaveSession, notify }) {
  const [viewMode, setViewMode] = useState('setup'); // 'setup' | 'active' | 'history'
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [selectedThemes, setSelectedThemes] = useState(['Problem Solving', 'Ownership', 'Collaboration']);
  const [questionCount, setQuestionCount] = useState(3);
  const [generating, setGenerating] = useState(false);

  // Active session state
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState({});
  const [feedbackMap, setFeedbackMap] = useState({});
  const [evaluating, setEvaluating] = useState(false);

  // Optional timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  // History viewer
  const [selectedHistoryId, setSelectedHistoryId] = useState(null);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const toggleTheme = (name) => {
    setSelectedThemes((prev) => {
      if (prev.includes(name)) return prev.filter((t) => t !== name);
      if (prev.length >= 4) {
        notify('Select up to 4 themes per practice session.', 'warning');
        return prev;
      }
      return [...prev, name];
    });
  };

  const handleStartSession = async () => {
    if (selectedThemes.length === 0) {
      notify('Please select at least 1 interview theme.', 'warning');
      return;
    }
    setGenerating(true);
    try {
      const qs = await aiService.generatePracticeQuestions({
        targetRole: targetRole.trim(),
        themes: selectedThemes,
        count: questionCount,
      });
      setQuestions(qs);
      setCurrentIndex(0);
      setAnswersMap({});
      setFeedbackMap({});
      setSeconds(0);
      setTimerRunning(false);
      setViewMode('active');
      notify('Practice session ready. Take your time with each response.', 'success');
    } catch (err) {
      notify(err.message || 'Could not generate practice questions.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? answersMap[currentQuestion.id] || '' : '';
  const currentFeedback = currentQuestion ? feedbackMap[currentQuestion.id] || null : null;

  const handleEvaluate = async () => {
    if (!currentQuestion || currentAnswer.trim().length < 25) {
      notify('Write a fuller response (at least a few sentences) before requesting feedback.', 'warning');
      return;
    }
    setTimerRunning(false);
    setEvaluating(true);
    try {
      const fb = await aiService.evaluateInterviewAnswer({
        question: currentQuestion.question,
        answer: currentAnswer.trim(),
        targetRole: targetRole.trim(),
      });
      setFeedbackMap((prev) => ({ ...prev, [currentQuestion.id]: fb }));
    } catch (err) {
      notify(err.message || 'Evaluation failed.', 'error');
    } finally {
      setEvaluating(false);
    }
  };

  const handleRetry = () => {
    if (!currentQuestion) return;
    setFeedbackMap((prev) => {
      const copy = { ...prev };
      delete copy[currentQuestion.id];
      return copy;
    });
    setSeconds(0);
  };

  const handleCompleteSession = () => {
    const session = {
      id: `prac-${Date.now()}`,
      targetRole: targetRole.trim() || 'General Professional',
      themes: selectedThemes,
      questions,
      answers: questions.map((q) => ({ questionId: q.id, answer: answersMap[q.id] || '' })),
      feedback: feedbackMap,
      createdAt: new Date().toISOString(),
    };
    onSaveSession(session);
    setViewMode('history');
    setSelectedHistoryId(session.id);
    notify('Practice session saved to history.', 'success');
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const ratingStyle = (r) => {
    if (r === 'Strong') return 'text-[#2E9E6B] bg-[#2E9E6B]/10 border-[#2E9E6B]/30';
    if (r === 'Needs Work') return 'text-[#D99B26] bg-[#D99B26]/10 border-[#D99B26]/30';
    return 'text-[#438DFF] bg-[#438DFF]/10 border-[#438DFF]/30';
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#222A36]">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Practice Room</p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Behavioral Interview Rehearsal</h1>
          <p className="text-sm text-[#929BAA] mt-1">
            Practice articulating your stories under realistic prompts and receive 7-dimension qualitative feedback.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#131923] border border-[#222A36] p-1 rounded-md">
          <button
            onClick={() => setViewMode(questions.length > 0 && viewMode === 'active' ? 'active' : 'setup')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              viewMode !== 'history' ? 'bg-[#438DFF] text-white' : 'text-[#929BAA] hover:text-[#F1F4F9]'
            }`}
          >
            Practice Session
          </button>
          <button
            onClick={() => setViewMode('history')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              viewMode === 'history' ? 'bg-[#438DFF] text-white' : 'text-[#929BAA] hover:text-[#F1F4F9]'
            }`}
          >
            History ({practiceSessions.length})
          </button>
        </div>
      </div>

      {/* SETUP VIEW */}
      {viewMode === 'setup' && (
        <div className="max-w-3xl bg-[#131923] border border-[#222A36] rounded-lg p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#929BAA] mb-1.5">Target Role or Industry</label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Associate Product Manager"
                className="w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-sm text-[#F1F4F9] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#929BAA] mb-1.5">Session Length</label>
              <div className="grid grid-cols-2 gap-2">
                {[3, 5].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`py-2 text-xs font-medium rounded-md border transition-colors ${
                      questionCount === cnt
                        ? 'bg-[#438DFF]/15 border-[#438DFF] text-[#F1F4F9]'
                        : 'bg-[#0E1219] border-[#222A36] text-[#929BAA]'
                    }`}
                  >
                    {cnt} Questions
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#929BAA] mb-2">
              Select Interview Themes ({selectedThemes.length}/4 selected)
            </label>
            <div className="flex flex-wrap gap-2">
              {competencies.map((c) => {
                const active = selectedThemes.includes(c.name);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleTheme(c.name)}
                    className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                      active
                        ? 'bg-[#438DFF]/15 border-[#438DFF] text-[#F1F4F9]'
                        : 'bg-[#0E1219] border-[#222A36] text-[#929BAA] hover:text-[#F1F4F9]'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between gap-4 border-t border-[#222A36]">
            <p className="text-[11px] text-[#929BAA]">
              AI feedback is designed for structured reflection and practice, not as a prediction of actual interview outcomes.
            </p>
            <button
              onClick={handleStartSession}
              disabled={generating}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-50 text-white rounded-md shrink-0"
            >
              {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Target className="w-3.5 h-3.5" />}
              {generating ? 'Generating Session...' : 'Generate Practice Session'}
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE PRACTICE VIEW */}
      {viewMode === 'active' && currentQuestion && (
        <div className="space-y-5">
          {/* Progress Bar */}
          <div className="flex items-center justify-between text-xs text-[#929BAA]">
            <span>
              Question <strong className="text-[#F1F4F9]">{currentIndex + 1}</strong> of {questions.length} ·{' '}
              <span className="text-[#438DFF]">{currentQuestion.theme}</span>
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setTimerRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#131923] border border-[#222A36] text-[#F1F4F9] tabular-nums"
              >
                {timerRunning ? <Pause className="w-3 h-3 text-[#D99B26]" /> : <Play className="w-3 h-3 text-[#438DFF]" />}
                {formatTimer(seconds)}
              </button>
              <button
                onClick={() => setViewMode('setup')}
                className="text-[#929BAA] hover:text-[#F1F4F9]"
              >
                Exit
              </button>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6">
            <h2 className="text-lg font-semibold text-[#F1F4F9] leading-snug">{currentQuestion.question}</h2>
            <p className="text-xs text-[#929BAA] mt-2">
              <span className="text-[#438DFF] font-medium">Focus: </span>
              {currentQuestion.whatInterviewersLookFor}
            </p>

            <textarea
              rows={8}
              value={currentAnswer}
              onChange={(e) =>
                setAnswersMap((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))
              }
              placeholder="Write your response as you would speak it in an interview..."
              className="mt-4 w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md p-4 text-sm text-[#F1F4F9] leading-relaxed outline-none"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-[#929BAA] tabular-nums">
                {estimateSpeakingTime(currentAnswer).words} words · {estimateSpeakingTime(currentAnswer).label}
              </span>
              <div className="flex items-center gap-2.5">
                {currentFeedback && (
                  <button
                    onClick={handleRetry}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retry Question
                  </button>
                )}
                <button
                  onClick={handleEvaluate}
                  disabled={evaluating || !currentAnswer.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-50 text-white rounded-md"
                >
                  {evaluating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  {evaluating ? 'Evaluating Response...' : 'Submit for Feedback'}
                </button>
              </div>
            </div>
          </div>

          {/* 7-Dimension Feedback Panel */}
          {currentFeedback && (
            <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#222A36]">
                <div>
                  <h3 className="text-sm font-semibold text-[#F1F4F9]">Structured Qualitative Feedback</h3>
                  <p className="text-xs text-[#929BAA] mt-0.5">{currentFeedback.overallSummary}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {(currentFeedback.dimensions || []).map((dim) => (
                  <div key={dim.name} className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-semibold text-[#F1F4F9]">{dim.name}</span>
                      <span className={`px-2 py-0.5 text-[10px] font-medium rounded border ${ratingStyle(dim.rating)}`}>
                        {dim.rating}
                      </span>
                    </div>
                    <p className="text-xs text-[#929BAA] leading-relaxed">{dim.assessment}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-md bg-[#0E1219] border border-[#222A36]">
                  <div className="text-xs font-semibold text-[#2E9E6B] mb-2">What Worked Well</div>
                  <ul className="space-y-1.5 text-xs text-[#F1F4F9]">
                    {(currentFeedback.strengths || []).map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-md bg-[#0E1219] border border-[#222A36]">
                  <div className="text-xs font-semibold text-[#D99B26] mb-2">Specific Improvements</div>
                  <ul className="space-y-1.5 text-xs text-[#F1F4F9]">
                    {(currentFeedback.improvements || []).map((imp, i) => (
                      <li key={i}>• {imp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#222A36]">
                <p className="text-[11px] text-[#929BAA] italic">
                  AI feedback is designed for structured reflection and practice, not as a prediction of actual interview outcomes.
                </p>
                {currentIndex < questions.length - 1 ? (
                  <button
                    onClick={() => {
                      setCurrentIndex((i) => i + 1);
                      setSeconds(0);
                      setTimerRunning(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md shrink-0"
                  >
                    Next Question <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={handleCompleteSession}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#2E9E6B] hover:bg-[#27895C] text-white rounded-md shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Completed Session
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PRACTICE HISTORY VIEW */}
      {viewMode === 'history' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2.5">
            {practiceSessions.length === 0 ? (
              <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6 text-center text-xs text-[#929BAA]">
                No saved practice sessions yet.
              </div>
            ) : (
              practiceSessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedHistoryId(s.id)}
                  className={`w-full p-4 rounded-lg border text-left transition-colors ${
                    selectedHistoryId === s.id
                      ? 'bg-[#438DFF]/10 border-[#438DFF]'
                      : 'bg-[#131923] border-[#222A36] hover:border-[#364459]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#F1F4F9]">{s.targetRole}</div>
                  <div className="text-[11px] text-[#929BAA] mt-1">
                    {s.questions.length} questions · {formatRelativeDate(s.createdAt)}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {(s.themes || []).map((t) => (
                      <span key={t} className="px-1.5 py-0.5 text-[10px] rounded bg-[#0E1219] text-[#929BAA]">
                        {t}
                      </span>
                    ))}
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-8">
            {(() => {
              const session = practiceSessions.find((s) => s.id === selectedHistoryId) || practiceSessions[0];
              if (!session) {
                return (
                  <div className="bg-[#131923] border border-[#222A36] rounded-lg p-10 text-center text-xs text-[#929BAA]">
                    Complete a practice session to review your answers and feedback here.
                  </div>
                );
              }
              return (
                <div className="space-y-4">
                  {session.questions.map((q, idx) => {
                    const ans = session.answers.find((a) => a.questionId === q.id)?.answer;
                    const fb = session.feedback?.[q.id];
                    return (
                      <div key={q.id} className="bg-[#131923] border border-[#222A36] rounded-lg p-5 space-y-3">
                        <div className="text-xs text-[#438DFF] font-medium">
                          Q{idx + 1} · {q.theme}
                        </div>
                        <div className="text-sm font-semibold text-[#F1F4F9]">{q.question}</div>
                        <div className="p-3 rounded bg-[#0E1219] border border-[#222A36] text-xs text-[#F1F4F9] whitespace-pre-wrap">
                          {ans || 'No answer recorded.'}
                        </div>
                        {fb && (
                          <div className="pt-2 border-t border-[#222A36] text-xs text-[#929BAA]">
                            <span className="text-[#F1F4F9] font-medium">Summary: </span>
                            {fb.overallSummary}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 14. SETTINGS VIEW & ONBOARDING MODAL
 * ============================================================================ */

function SettingsView({
  profile,
  onSaveProfile,
  onRerunOnboarding,
  onExportJson,
  onResetDemo,
  onClearAll,
}) {
  const [name, setName] = useState(profile.name || '');
  const [industries, setIndustries] = useState(profile.industries || []);
  const [confirmAction, setConfirmAction] = useState(null); // 'reset' | 'clear' | null

  const toggleIndustry = (ind) => {
    setIndustries((prev) => (prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind]));
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-6 border-b border-[#222A36]">
        <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Settings</p>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Workspace & Data</h1>
        <p className="text-sm text-[#929BAA] mt-1">
          Manage your profile, export your experience archive, or reset demonstration data.
        </p>
      </div>

      {/* Profile */}
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#F1F4F9]">Personal Profile</h2>
        <div>
          <label className="block text-xs font-medium text-[#929BAA] mb-1.5">Display Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full max-w-sm bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-sm text-[#F1F4F9] outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#929BAA] mb-2">Target Industries</label>
          <div className="flex flex-wrap gap-2">
            {INDUSTRY_OPTIONS.map((ind) => {
              const active = industries.includes(ind);
              return (
                <button
                  key={ind}
                  type="button"
                  onClick={() => toggleIndustry(ind)}
                  className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                    active
                      ? 'bg-[#438DFF]/15 border-[#438DFF] text-[#F1F4F9]'
                      : 'bg-[#0E1219] border-[#222A36] text-[#929BAA]'
                  }`}
                >
                  {ind}
                </button>
              );
            })}
          </div>
        </div>
        <div className="pt-2">
          <button
            onClick={() => onSaveProfile({ ...profile, name: name.trim() || 'Storyteller', industries })}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md"
          >
            <Save className="w-3.5 h-3.5" /> Save Profile
          </button>
        </div>
      </div>

      {/* Data Controls */}
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#F1F4F9]">Archive & Demo Data</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
          >
            <Download className="w-3.5 h-3.5 text-[#438DFF]" /> Export Archive JSON
          </button>
          <button
            onClick={onRerunOnboarding}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
          >
            <Compass className="w-3.5 h-3.5" /> Re-run Onboarding
          </button>
          <button
            onClick={() => setConfirmAction('reset')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#D99B26] border border-[#D99B26]/30 rounded-md"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </button>
          <button
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#0E1219] hover:bg-red-500/10 text-red-400 border border-red-500/30 rounded-md"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All Data
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmAction === 'reset'}
        title="Reset Demonstration Data"
        message="This will replace your current archive, competency links, and saved answers with the 5 sample experiences. Continue?"
        confirmLabel="Reset Demo Data"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          onResetDemo();
          setConfirmAction(null);
        }}
      />

      <ConfirmModal
        open={confirmAction === 'clear'}
        title="Clear All Data"
        message="This will permanently delete all experiences, saved answers, and practice sessions from local storage. This cannot be undone."
        confirmLabel="Clear Everything"
        danger
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          onClearAll();
          setConfirmAction(null);
        }}
      />
    </div>
  );
}

function OnboardingModal({ open, profile, onComplete, onCompleteAndAdd }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState(profile.name || '');
  const [goals, setGoals] = useState(profile.goals || []);
  const [industries, setIndustries] = useState(profile.industries || []);

  if (!open) return null;

  const toggle = (list, setList, val) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const updatedProfile = {
    name: name.trim() || 'Alex',
    goals,
    industries,
    onboardingCompleted: true,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-[3px] p-4">
      <div className="w-full max-w-lg bg-[#131923] border border-[#222A36] rounded-lg overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-[#0E1219] border-b border-[#222A36] flex items-center justify-between">
          <AnecdoteLogo />
          <span className="text-[11px] text-[#929BAA] tabular-nums">Step {step} of 3</span>
        </div>

        <div className="p-6 space-y-5">
          {step === 1 && (
            <>
              <div>
                <h2 className="text-lg font-semibold text-[#F1F4F9]">Your experiences, remembered.</h2>
                <p className="text-xs text-[#929BAA] mt-1.5 leading-relaxed">
                  Anecdote turns scattered internships, projects, and leadership moments into a structured storytelling library—so you never scramble to recall your best examples before an interview.
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#929BAA] mb-1.5">What should we call you?</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your first name"
                  className="w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-sm text-[#F1F4F9] outline-none"
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h2 className="text-base font-semibold text-[#F1F4F9]">Tailor your workspace</h2>
                <p className="text-xs text-[#929BAA] mt-1">Select your primary goals and target industries.</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#929BAA] mb-2">Primary Goals</label>
                <div className="space-y-1.5">
                  {GOAL_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggle(goals, setGoals, g)}
                      className={`w-full px-3 py-2 text-xs rounded-md border text-left transition-colors ${
                        goals.includes(g)
                          ? 'bg-[#438DFF]/15 border-[#438DFF] text-[#F1F4F9]'
                          : 'bg-[#0E1219] border-[#222A36] text-[#929BAA]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#929BAA] mb-2">Target Industries</label>
                <div className="flex flex-wrap gap-1.5">
                  {INDUSTRY_OPTIONS.map((ind) => (
                    <button
                      key={ind}
                      type="button"
                      onClick={() => toggle(industries, setIndustries, ind)}
                      className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors ${
                        industries.includes(ind)
                          ? 'bg-[#438DFF]/15 border-[#438DFF] text-[#F1F4F9]'
                          : 'bg-[#0E1219] border-[#222A36] text-[#929BAA]'
                      }`}
                    >
                      {ind}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h2 className="text-base font-semibold text-[#F1F4F9]">Ready to begin</h2>
                <p className="text-xs text-[#929BAA] mt-1.5 leading-relaxed">
                  We have preloaded 5 realistic <span className="text-[#F1F4F9]">Sample</span> experiences so you can explore Story Intelligence, Interview Studio, and Story Map immediately—or start by capturing your own experience.
                </p>
              </div>
              <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36] text-xs text-[#929BAA] space-y-1.5">
                <div className="text-[#F1F4F9] font-medium">Core Workflow</div>
                <div>Capture → Analyze in Story Intelligence → Map Competencies → Craft in Studio → Practice</div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 bg-[#0E1219] border-t border-[#222A36] flex items-center justify-between">
          <button
            onClick={() => onComplete(updatedProfile)}
            className="text-xs text-[#929BAA] hover:text-[#F1F4F9]"
          >
            Skip
          </button>
          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="px-3 py-1.5 text-xs text-[#929BAA] hover:text-[#F1F4F9] bg-[#131923] border border-[#222A36] rounded-md"
              >
                Back
              </button>
            )}
            {step < 3 ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                className="px-4 py-1.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md"
              >
                Continue
              </button>
            ) : (
              <>
                <button
                  onClick={() => onComplete(updatedProfile)}
                  className="px-3.5 py-1.5 text-xs font-medium bg-[#131923] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
                >
                  Explore Dashboard
                </button>
                <button
                  onClick={() => onCompleteAndAdd(updatedProfile)}
                  className="px-4 py-1.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md"
                >
                  + Add First Experience
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 15. MAIN APPLICATION SHELL
 * ============================================================================ */

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'archive', label: 'My Archive', icon: Archive },
  { id: 'intelligence', label: 'Story Intelligence', icon: Sparkles },
  { id: 'studio', label: 'Interview Studio', icon: Mic },
  { id: 'map', label: 'Story Map', icon: Network },
  { id: 'practice', label: 'Practice Room', icon: Target },
];

export default function App() {
  const [data, setData] = useState(() => storageService.loadAll());
  const [activeNav, setActiveNav] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cross-module selection states
  const [archiveSelectedId, setArchiveSelectedId] = useState(null);
  const [intelligenceExpId, setIntelligenceExpId] = useState(null);
  const [studioExpId, setStudioExpId] = useState(null);

  // Modals & Toasts
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(!data.profile?.onboardingCompleted);
  const [toasts, setToasts] = useState([]);

  // Persist every state change cleanly
  useEffect(() => {
    storageService.saveAll(data);
  }, [data]);

  const notify = useCallback((message, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const pushActivity = useCallback((label, type = 'experience') => {
    return {
      id: `act-${Date.now()}`,
      type,
      label,
      timestamp: new Date().toISOString(),
    };
  }, []);

  // Handlers
  const handleSaveExperience = (record, isEditing) => {
    setData((prev) => {
      const experiences = isEditing
        ? prev.experiences.map((e) => (e.id === record.id ? record : e))
        : [record, ...prev.experiences];
      const act = pushActivity(
        isEditing ? `Updated "${record.title}"` : `Captured new experience "${record.title}"`
      );
      return {
        ...prev,
        experiences,
        activities: [act, ...prev.activities].slice(0, 20),
      };
    });
    setExpModalOpen(false);
    setEditingExp(null);
    notify(isEditing ? 'Experience updated.' : 'Experience saved to My Archive.', 'success');
  };

  const handleUpdateExperienceInline = (updatedRecord, activityLabel) => {
    setData((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) => (e.id === updatedRecord.id ? updatedRecord : e)),
      activities: activityLabel
        ? [pushActivity(activityLabel), ...prev.activities].slice(0, 20)
        : prev.activities,
    }));
  };

  const handleDeleteExperience = (id) => {
    const target = data.experiences.find((e) => e.id === id);
    setData((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((e) => e.id !== id),
      competencies: prev.competencies.map((c) => ({
        ...c,
        links: c.links.filter((l) => l.experienceId !== id),
      })),
      activities: target
        ? [pushActivity(`Deleted "${target.title}"`), ...prev.activities].slice(0, 20)
        : prev.activities,
    }));
    notify('Experience deleted from archive.', 'success');
  };

  const handleSaveAnswer = (record, isUpdating) => {
    setData((prev) => {
      const interviewAnswers = isUpdating
        ? prev.interviewAnswers.map((a) => (a.id === record.id ? record : a))
        : [record, ...prev.interviewAnswers];
      const expTitle = prev.experiences.find((e) => e.id === record.experienceId)?.title || 'story';
      return {
        ...prev,
        interviewAnswers,
        activities: [
          pushActivity(`Saved ${record.answerFormat} answer for "${expTitle}"`, 'answer'),
          ...prev.activities,
        ].slice(0, 20),
      };
    });
  };

  const handleDeleteAnswer = (id) => {
    setData((prev) => ({
      ...prev,
      interviewAnswers: prev.interviewAnswers.filter((a) => a.id !== id),
    }));
    notify('Saved answer removed.', 'success');
  };

  const handleUpdateCompetencies = (nextComps, activityLabel) => {
    setData((prev) => ({
      ...prev,
      competencies: nextComps,
      activities: activityLabel
        ? [pushActivity(activityLabel, 'competency'), ...prev.activities].slice(0, 20)
        : prev.activities,
    }));
  };

  const handleSavePracticeSession = (session) => {
    setData((prev) => ({
      ...prev,
      practiceSessions: [session, ...prev.practiceSessions],
      activities: [
        pushActivity(`Completed ${session.questions.length}-question practice for ${session.targetRole}`, 'practice'),
        ...prev.activities,
      ].slice(0, 20),
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `anecdote-archive-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Archive exported as JSON.', 'success');
  };

  const handleNavigate = (dest) => {
    setActiveNav(dest);
    if (dest !== 'archive') setArchiveSelectedId(null);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#080A0E] text-[#F1F4F9] flex flex-col lg:flex-row font-sans antialiased selection:bg-[#438DFF]/30">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        body, html {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          background-color: #080A0E;
          color: #F1F4F9;
        }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #080A0E; }
        ::-webkit-scrollbar-thumb { background: #222A36; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #364459; }
      `}</style>

      {/* Desktop Left Sidebar (240px) */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0E1219] border-r border-[#222A36] z-30">
        <div className="px-5 py-5 border-b border-[#222A36]">
          <AnecdoteLogo />
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md transition-colors ${
                  active
                    ? 'bg-[#131923] text-[#F1F4F9] border border-[#222A36]'
                    : 'text-[#929BAA] hover:text-[#F1F4F9] hover:bg-[#131923]/60 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#438DFF]' : 'text-[#929BAA]'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Bottom Settings */}
        <div className="p-3 border-t border-[#222A36]">
          <button
            onClick={() => handleNavigate('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md transition-colors ${
              activeNav === 'settings'
                ? 'bg-[#131923] text-[#F1F4F9] border border-[#222A36]'
                : 'text-[#929BAA] hover:text-[#F1F4F9] hover:bg-[#131923]/60 border border-transparent'
            }`}
          >
            <Settings className={`w-4 h-4 ${activeNav === 'settings' ? 'text-[#438DFF]' : 'text-[#929BAA]'}`} />
            Settings
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0E1219]/95 backdrop-blur border-b border-[#222A36] px-4 py-3 flex items-center justify-between">
        <AnecdoteLogo />
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 text-[#929BAA] hover:text-[#F1F4F9] rounded-md border border-[#222A36]"
          aria-label="Open navigation"
        >
          <Menu className="w-4 h-4" />
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-64 max-w-[80vw] bg-[#0E1219] border-r border-[#222A36] flex flex-col h-full z-10">
            <div className="px-5 py-4 border-b border-[#222A36] flex items-center justify-between">
              <AnecdoteLogo />
              <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-[#929BAA]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {[...NAV_ITEMS, { id: 'settings', label: 'Settings', icon: Settings }].map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md ${
                      active ? 'bg-[#131923] text-[#F1F4F9] border border-[#222A36]' : 'text-[#929BAA]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-[#438DFF]' : 'text-[#929BAA]'}`} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <main className="flex-1 lg:pl-60 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8">
          {activeNav === 'overview' && (
            <OverviewView
              profile={data.profile}
              experiences={data.experiences}
              competencies={data.competencies}
              interviewAnswers={data.interviewAnswers}
              practiceSessions={data.practiceSessions}
              activities={data.activities}
              onNavigate={handleNavigate}
              onQuickCapture={() => {
                setEditingExp(null);
                setExpModalOpen(true);
              }}
              onOpenExperience={(id) => {
                setArchiveSelectedId(id);
                setActiveNav('archive');
              }}
              onAnalyzeExperience={(id) => {
                setIntelligenceExpId(id);
                setActiveNav('intelligence');
              }}
            />
          )}

          {activeNav === 'archive' && (
            <ArchiveView
              experiences={data.experiences}
              selectedExperienceId={archiveSelectedId}
              onSelectExperience={setArchiveSelectedId}
              onAddExperience={() => {
                setEditingExp(null);
                setExpModalOpen(true);
              }}
              onEditExperience={(exp) => {
                setEditingExp(exp);
                setExpModalOpen(true);
              }}
              onDeleteExperience={handleDeleteExperience}
              onAnalyzeInIntelligence={(id) => {
                setIntelligenceExpId(id);
                setActiveNav('intelligence');
              }}
              onUseInStudio={(id) => {
                setStudioExpId(id);
                setActiveNav('studio');
              }}
            />
          )}

          {activeNav === 'intelligence' && (
            <StoryIntelligenceView
              experiences={data.experiences}
              initialExperienceId={intelligenceExpId}
              onUpdateExperience={handleUpdateExperienceInline}
              onUseInStudio={(id) => {
                setStudioExpId(id);
                setActiveNav('studio');
              }}
              notify={notify}
            />
          )}

          {activeNav === 'studio' && (
            <InterviewStudioView
              experiences={data.experiences}
              interviewAnswers={data.interviewAnswers}
              initialExperienceId={studioExpId}
              onSaveAnswer={handleSaveAnswer}
              onDeleteAnswer={handleDeleteAnswer}
              notify={notify}
            />
          )}

          {activeNav === 'map' && (
            <StoryMapView
              experiences={data.experiences}
              competencies={data.competencies}
              onUpdateCompetencies={handleUpdateCompetencies}
              onOpenExperience={(id) => {
                setArchiveSelectedId(id);
                setActiveNav('archive');
              }}
              notify={notify}
            />
          )}

          {activeNav === 'practice' && (
            <PracticeRoomView
              competencies={data.competencies}
              practiceSessions={data.practiceSessions}
              onSaveSession={handleSavePracticeSession}
              notify={notify}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsView
              profile={data.profile}
              onSaveProfile={(p) => {
                setData((prev) => ({ ...prev, profile: p }));
                notify('Profile updated.', 'success');
              }}
              onRerunOnboarding={() => setShowOnboarding(true)}
              onExportJson={handleExportJson}
              onResetDemo={() => {
                const fresh = storageService.resetDemoData();
                setData(fresh);
                notify('Demo data restored.', 'success');
              }}
              onClearAll={() => {
                const cleared = storageService.clearAllData(data.profile);
                setData(cleared);
                notify('All archive data cleared.', 'success');
              }}
            />
          )}
        </div>
      </main>

      {/* Experience Capture / Edit Modal */}
      <ExperienceModal
        open={expModalOpen}
        initialExperience={editingExp}
        onClose={() => {
          setExpModalOpen(false);
          setEditingExp(null);
        }}
        onSave={handleSaveExperience}
        notify={notify}
      />

      {/* First-Time Onboarding Modal */}
      <OnboardingModal
        open={showOnboarding}
        profile={data.profile}
        onComplete={(updatedProfile) => {
          setData((prev) => ({ ...prev, profile: updatedProfile }));
          setShowOnboarding(false);
        }}
        onCompleteAndAdd={(updatedProfile) => {
          setData((prev) => ({ ...prev, profile: updatedProfile }));
          setShowOnboarding(false);
          setEditingExp(null);
          setExpModalOpen(true);
        }}
      />

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-md border text-xs font-medium shadow-lg backdrop-blur flex items-center gap-2 ${
              t.type === 'error'
                ? 'bg-[#1E1418] border-red-500/40 text-red-200'
                : t.type === 'warning'
                ? 'bg-[#1D1912] border-[#D99B26]/40 text-[#F1F4F9]'
                : 'bg-[#131923] border-[#438DFF]/40 text-[#F1F4F9]'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#2E9E6B] shrink-0" />}
            {t.type === 'warning' && <AlertCircle className="w-4 h-4 text-[#D99B26] shrink-0" />}
            {t.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}