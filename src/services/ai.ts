import type {
  Competency,
  CompetencySuggestion,
  Experience,
  ExtractedExperienceDraft,
  FollowUpQuestion,
  PracticeEvaluation,
  PracticeQuestion,
  StoryAnalysis,
  StructureBreakdownItem,
} from '../types';
import { EXPERIENCE_CATEGORIES } from '../data/constants';

const REQUEST_TIMEOUT_MS = 40000;

async function postAi<T>(endpoint: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const msg =
        payload && typeof payload.error === 'string'
          ? payload.error
          : `Request could not be completed (${response.status}). Please try again.`;
      throw new Error(msg);
    }

    if (!payload || typeof payload !== 'object') {
      throw new Error('Received an unexpected empty response from the server. Your data is safe.');
    }

    return payload as T;
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('The AI request timed out. Your saved data was not modified—please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function asStr(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}

function asStrArr(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((item): item is string => typeof item === 'string') : [];
}

function validateExtractedDraft(raw: Record<string, unknown>): ExtractedExperienceDraft {
  const cat = asStr(raw.category, 'Work');
  return {
    title: asStr(raw.title),
    organization: asStr(raw.organization),
    role: asStr(raw.role),
    category: EXPERIENCE_CATEGORIES.includes(cat) ? cat : 'Work',
    startDate: asStr(raw.startDate),
    endDate: asStr(raw.endDate),
    situation: asStr(raw.situation),
    challenge: asStr(raw.challenge),
    task: asStr(raw.task),
    actions: asStr(raw.actions),
    decisions: asStr(raw.decisions),
    obstacles: asStr(raw.obstacles),
    results: asStr(raw.results),
    lessons: asStr(raw.lessons),
    skills: asStrArr(raw.skills),
    tags: asStrArr(raw.tags),
    aiSummary: asStr(raw.aiSummary),
    missingNotes: asStrArr(raw.missingNotes),
  };
}

function validateStoryAnalysis(raw: Record<string, unknown>): StoryAnalysis {
  const b = (raw.breakdown && typeof raw.breakdown === 'object' ? raw.breakdown : {}) as Record<string, unknown>;
  const framingsRaw = Array.isArray(raw.alternativeFramings) ? raw.alternativeFramings : [];
  return {
    breakdown: {
      situation: asStr(b.situation, 'Not yet specified in your record.'),
      challenge: asStr(b.challenge, 'Not yet specified in your record.'),
      task: asStr(b.task, 'Not yet specified in your record.'),
      action: asStr(b.action, 'Not yet specified in your record.'),
      result: asStr(b.result, 'Not yet specified in your record.'),
      skills: asStrArr(b.skills),
      decisions: asStr(b.decisions, 'Not yet specified in your record.'),
      impact: asStr(b.impact, 'Not yet specified in your record.'),
      lessons: asStr(b.lessons, 'Not yet specified in your record.'),
    },
    missingInfo: asStrArr(raw.missingInfo),
    vagueClaims: asStrArr(raw.vagueClaims),
    exampleOpportunities: asStrArr(raw.exampleOpportunities),
    transferableSkills: asStrArr(raw.transferableSkills),
    alternativeFramings: framingsRaw
      .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === 'object'))
      .map((f) => ({
        angle: asStr(f.angle, 'Alternative Angle'),
        explanation: asStr(f.explanation),
      })),
    professionalSummary: asStr(raw.professionalSummary),
    completenessExplanation: asStr(raw.completenessExplanation),
  };
}

export interface RecommendResponse {
  recommendedExperienceId: string;
  rationale: string;
  alternativeId?: string;
  caveat?: string;
}

export interface GenerateAnswerResponse {
  response: string;
  structureBreakdown: StructureBreakdownItem[];
  keyPointsToEmphasize: string[];
  suggestedImprovements: string[];
  groundingNote?: string;
}

export const aiService = {
  async extractExperience(rawText: string): Promise<ExtractedExperienceDraft> {
    const raw = await postAi<Record<string, unknown>>('/api/ai/extract', { rawText });
    return validateExtractedDraft(raw);
  },

  async analyzeExperience(experience: Experience): Promise<StoryAnalysis> {
    const raw = await postAi<Record<string, unknown>>('/api/ai/analyze', { experience });
    return validateStoryAnalysis(raw);
  },

  async generateFollowUpQuestions(experience: Experience): Promise<FollowUpQuestion[]> {
    const raw = await postAi<{ questions?: unknown[] }>('/api/ai/follow-up-questions', { experience });
    const list = Array.isArray(raw.questions) ? raw.questions : [];
    return list
      .filter((q): q is Record<string, unknown> => Boolean(q && typeof q === 'object'))
      .map((q, idx) => ({
        id: asStr(q.id, `fq-${Date.now()}-${idx}`),
        targetField: asStr(q.targetField, 'actions'),
        question: asStr(q.question),
        whyItMatters: asStr(q.whyItMatters),
      }))
      .filter((q) => Boolean(q.question));
  },

  async recommendExperience(question: string, experiences: Experience[]): Promise<RecommendResponse> {
    const raw = await postAi<Record<string, unknown>>('/api/ai/recommend', { question, experiences });
    return {
      recommendedExperienceId: asStr(raw.recommendedExperienceId),
      rationale: asStr(raw.rationale),
      alternativeId: asStr(raw.alternativeId) || undefined,
      caveat: asStr(raw.caveat) || undefined,
    };
  },

  async generateInterviewAnswer(params: {
    question: string;
    experience: Experience;
    format: string;
    length: string;
    targetRole: string;
  }): Promise<GenerateAnswerResponse> {
    const raw = await postAi<Record<string, unknown>>('/api/ai/generate-answer', params);
    const sbRaw = Array.isArray(raw.structureBreakdown) ? raw.structureBreakdown : [];
    return {
      response: asStr(raw.response),
      structureBreakdown: sbRaw
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .map((s) => ({
          section: asStr(s.section, 'Section'),
          summary: asStr(s.summary),
        })),
      keyPointsToEmphasize: asStrArr(raw.keyPointsToEmphasize),
      suggestedImprovements: asStrArr(raw.suggestedImprovements),
      groundingNote: asStr(raw.groundingNote) || undefined,
    };
  },

  async analyzeCompetencies(
    experiences: Experience[],
    competencies: Competency[]
  ): Promise<CompetencySuggestion[]> {
    const raw = await postAi<{ suggestions?: unknown[] }>('/api/ai/analyze-competencies', {
      experiences,
      competencies,
    });
    const list = Array.isArray(raw.suggestions) ? raw.suggestions : [];
    return list
      .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
      .map((s) => ({
        competencyId: asStr(s.competencyId),
        experienceId: asStr(s.experienceId),
        rationale: asStr(s.rationale),
      }))
      .filter((s) => Boolean(s.competencyId && s.experienceId));
  },

  async generatePracticeQuestions(params: {
    targetRole: string;
    themes: string[];
    count: number;
  }): Promise<PracticeQuestion[]> {
    const raw = await postAi<{ questions?: unknown[] }>('/api/ai/practice-questions', params);
    const list = Array.isArray(raw.questions) ? raw.questions : [];
    return list
      .filter((q): q is Record<string, unknown> => Boolean(q && typeof q === 'object'))
      .map((q, idx) => ({
        id: asStr(q.id, `pq-${Date.now()}-${idx}`),
        theme: asStr(q.theme, params.themes[0] || 'General'),
        question: asStr(q.question),
        whatInterviewersLookFor: asStr(q.whatInterviewersLookFor),
      }))
      .filter((q) => Boolean(q.question));
  },

  async evaluateInterviewAnswer(params: {
    question: string;
    answer: string;
    targetRole: string;
  }): Promise<PracticeEvaluation> {
    const raw = await postAi<Record<string, unknown>>('/api/ai/evaluate-answer', params);
    const dimsRaw = Array.isArray(raw.dimensions) ? raw.dimensions : [];
    return {
      overallSummary: asStr(raw.overallSummary),
      dimensions: dimsRaw
        .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object'))
        .map((d) => ({
          name: asStr(d.name, 'Dimension'),
          rating: asStr(d.rating, 'Developing'),
          assessment: asStr(d.assessment),
        })),
      strengths: asStrArr(raw.strengths),
      improvements: asStrArr(raw.improvements),
    };
  },
};
