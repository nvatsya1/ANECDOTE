import { INITIAL_COMPETENCIES } from '../data/constants';
import type {
  ActivityItem,
  AppState,
  Competency,
  Experience,
  InterviewAnswer,
  PracticeSession,
  UserProfile,
} from '../types';
import { calculateCompleteness } from './completeness';

export function createDemoData(): AppState {
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

  const rawExperiences: Array<Omit<Experience, 'completeness'>> = [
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
        'I instrumented distributed trace spans across the checkout gateway, analyzed two weeks of anonymized p95 latency logs, and discovered three sequential inventory and promo-code calls that could safely run in parallel. I drafted a concise proposal, refactored the orchestration layer behind a feature flag, and paired with QA to validate fallback behavior under simulated timeout spikes.',
      decisions:
        'I chose to parallelize read-only validation calls and cache static tax region tables for 10 minutes rather than rewriting the legacy promo service, avoiding a risky schema migration two weeks before peak season.',
      obstacles:
        'An undocumented rate limit on the legacy inventory endpoint initially caused burst errors in staging; I introduced request coalescing and backoff to eliminate the spike.',
      results:
        'Median mobile checkout API latency dropped from 2.8s to 1.4s and p95 fell by 38% across the 25% canary rollout, which was promoted to 100% of production traffic before peak week with zero critical incidents.',
      lessons:
        'Measuring end-to-end user latency before debating architectural theories aligns teams quickly, and incremental behind-a-flag changes build trust faster than ambitious rewrites.',
      skills: ['TypeScript', 'Distributed Tracing', 'Performance Profiling', 'Technical Writing', 'API Design'],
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
        'I coordinated a quick team reset, built a realistic fallback outage layer using archived municipal CSV logs, and added a crowd-sourced station-status reporting flow so the demo remained genuinely useful.',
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

  const experiences: Experience[] = rawExperiences.map((e) => ({
    ...e,
    completeness: calculateCompleteness(e),
  }));

  const competencies: Competency[] = INITIAL_COMPETENCIES.map((c) => {
    const links: Competency['links'] = [];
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
      links.push({ experienceId: 'exp-sample-1', status: 'suggested', rationale: 'AI Suggestion: Authored proposal to align team on low-risk caching approach.' });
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

  const interviewAnswers: InterviewAnswer[] = [
    {
      id: 'ans-sample-1',
      question: 'Tell me about a time you had to make a difficult technical or product trade-off.',
      experienceId: 'exp-sample-1',
      experienceTitleSnapshot: 'Checkout Latency Optimization & Telemetry Overhaul',
      targetRole: 'Software Engineer',
      answerFormat: 'STAR',
      answerLength: 'Standard',
      isSample: true,
      isAiDraft: false,
      generatedResponse:
        'During my internship at Northstar Commerce, mobile checkout load times had crept above 2.8 seconds right before our back-to-school traffic peak. Because checkout spanned three legacy services without unified tracing, the team was split on what was actually slow.\n\nMy responsibility was to diagnose the bottleneck and ship a safe fix before peak week. I added trace spans across the gateway, analyzed two weeks of p95 latency logs, and found three sequential validation calls that could safely run in parallel.\n\nThe core trade-off was whether to rewrite the legacy promo service or parallelize the read-only calls and cache static tax tables for 10 minutes behind a feature flag. A rewrite was cleaner long-term, but too risky two weeks before peak traffic. I wrote a short proposal advocating for the incremental path, handled an undocumented inventory rate limit with request coalescing, and partnered with QA on timeout fallbacks.\n\nAs a result, median mobile checkout latency dropped from 2.8 seconds to 1.4 seconds, p95 fell by 38%, and we promoted the change to 100% of traffic with zero critical incidents.',
      editedResponse:
        'During my internship at Northstar Commerce, mobile checkout load times had crept above 2.8 seconds right before our back-to-school traffic peak. Because checkout spanned three legacy services without unified tracing, the team was split on what was actually slow.\n\nMy responsibility was to diagnose the bottleneck and ship a safe fix before peak week. I added trace spans across the gateway, analyzed two weeks of p95 latency logs, and found three sequential validation calls that could safely run in parallel.\n\nThe core trade-off was whether to rewrite the legacy promo service or parallelize the read-only calls and cache static tax tables for 10 minutes behind a feature flag. A rewrite was cleaner long-term, but too risky two weeks before peak traffic. I wrote a short proposal advocating for the incremental path, handled an undocumented inventory rate limit with request coalescing, and partnered with QA on timeout fallbacks.\n\nAs a result, median mobile checkout latency dropped from 2.8 seconds to 1.4 seconds, p95 fell by 38%, and we promoted the change to 100% of traffic with zero critical incidents.',
      breakdown: {
        Situation: 'Mobile checkout latency exceeded 2.8s ahead of peak traffic with unclear root cause.',
        Task: 'Diagnose latency drivers and deliver a low-risk mitigation.',
        Action: 'Added tracing, chose parallelization & short caching over risky rewrite, mitigated rate-limit burst.',
        Result: 'Median latency cut in half (2.8s to 1.4s), p95 down 38%, zero critical incidents.',
      },
      keyPoints: [
        'Grounded decision in trace data rather than assumptions',
        'Explicitly weighed long-term cleanliness against peak-traffic risk',
        'Handled unexpected rate-limit obstacle cleanly in staging',
      ],
      suggestions: ['Mention briefly how long the canary rollout ran if asked in follow-up.'],
      createdAt: daysAgo(2),
    },
  ];

  const activities: ActivityItem[] = [
    { id: 'act-1', type: 'answer', label: 'Sample: Saved STAR response for "Checkout Latency Optimization"', timestamp: daysAgo(2) },
    { id: 'act-2', type: 'experience', label: 'Sample: Added draft experience "Civic Transit Accessibility Hackathon Pivot"', timestamp: daysAgo(3) },
    { id: 'act-3', type: 'competency', label: 'Sample: Confirmed Conflict Resolution on Robotics Club experience', timestamp: daysAgo(4) },
  ];

  const profile: UserProfile = {
    name: '',
    goals: ['Prepare for upcoming behavioral interviews', 'Organize past internships and projects'],
    industries: ['Software Engineering', 'Product Management'],
    onboardingCompleted: false,
    welcomeDismissed: false,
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

const STORAGE_PREFIX = 'anecdote_v1_';

function safeParse<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const storageService = {
  loadAll(): AppState {
    const initialized = safeParse<boolean>('initialized', false);
    if (!initialized) {
      const demo = createDemoData();
      this.saveAll(demo);
      safeSet('initialized', true);
      return demo;
    }

    const demoFallback = createDemoData();
    const loadedExperiences = safeParse<Experience[]>('experiences', demoFallback.experiences);
    const normalizedExperiences = loadedExperiences.map((exp) => ({
      ...exp,
      isSample: Boolean(exp.isSample || exp.id.startsWith('exp-sample-')),
      completeness: exp.completeness || calculateCompleteness(exp),
    }));

    const loadedAnswers = safeParse<InterviewAnswer[]>('interviewAnswers', demoFallback.interviewAnswers).map(
      (ans) => ({
        ...ans,
        isSample: Boolean(ans.isSample || ans.id.startsWith('ans-sample-')),
      })
    );

    const loadedProfile = safeParse<UserProfile>('profile', demoFallback.profile);

    return {
      experiences: normalizedExperiences,
      competencies: safeParse<Competency[]>('competencies', demoFallback.competencies),
      interviewAnswers: loadedAnswers,
      practiceSessions: safeParse<PracticeSession[]>('practiceSessions', []),
      activities: safeParse<ActivityItem[]>('activities', demoFallback.activities),
      profile: {
        ...demoFallback.profile,
        ...loadedProfile,
      },
    };
  },

  saveAll(state: AppState): void {
    safeSet('experiences', state.experiences);
    safeSet('competencies', state.competencies);
    safeSet('interviewAnswers', state.interviewAnswers);
    safeSet('practiceSessions', state.practiceSessions);
    safeSet('activities', state.activities);
    safeSet('profile', state.profile);
  },

  removeSampleData(currentState: AppState): AppState {
    const sampleExpIds = new Set(
      currentState.experiences.filter((e) => e.isSample).map((e) => e.id)
    );
    const next: AppState = {
      ...currentState,
      experiences: currentState.experiences.filter((e) => !e.isSample),
      competencies: currentState.competencies.map((c) => ({
        ...c,
        links: c.links.filter((l) => !sampleExpIds.has(l.experienceId)),
      })),
      interviewAnswers: currentState.interviewAnswers.filter(
        (a) => !a.isSample && !sampleExpIds.has(a.experienceId)
      ),
      activities: currentState.activities.filter((a) => !a.label.startsWith('Sample:')),
    };
    this.saveAll(next);
    return next;
  },

  resetDemoData(currentProfile?: UserProfile): AppState {
    const demo = createDemoData();
    if (currentProfile) {
      demo.profile = { ...currentProfile, onboardingCompleted: true };
    } else {
      demo.profile.onboardingCompleted = true;
    }
    this.saveAll(demo);
    safeSet('initialized', true);
    return demo;
  },

  clearAllData(currentProfile: UserProfile): AppState {
    const empty: AppState = {
      experiences: [],
      competencies: INITIAL_COMPETENCIES.map((c) => ({ ...c, links: [] })),
      interviewAnswers: [],
      practiceSessions: [],
      activities: [],
      profile: { ...currentProfile, onboardingCompleted: true },
    };
    this.saveAll(empty);
    safeSet('initialized', true);
    return empty;
  },
};
