export type NavDestination =
  | 'overview'
  | 'archive'
  | 'intelligence'
  | 'studio'
  | 'map'
  | 'practice'
  | 'settings';

export type CompletenessStatus = 'Complete' | 'Developing' | 'Needs Detail';

export interface CompletenessInfo {
  score: number;
  presentFields: string[];
  missingFields: string[];
  status: CompletenessStatus;
}

export interface StoryBreakdown {
  situation: string;
  challenge: string;
  task: string;
  action: string;
  result: string;
  skills: string[];
  decisions: string;
  impact: string;
  lessons: string;
}

export interface AlternativeFraming {
  angle: string;
  explanation: string;
}

export interface StoryAnalysis {
  breakdown: StoryBreakdown;
  missingInfo: string[];
  vagueClaims: string[];
  exampleOpportunities: string[];
  transferableSkills: string[];
  alternativeFramings: AlternativeFraming[];
  professionalSummary: string;
  completenessExplanation: string;
}

export interface FollowUpQuestion {
  id: string;
  targetField: string;
  question: string;
  whyItMatters: string;
}

export interface Experience {
  id: string;
  title: string;
  organization: string;
  role: string;
  category: string;
  startDate: string;
  endDate: string;
  rawDescription: string;
  situation: string;
  challenge: string;
  task: string;
  actions: string;
  decisions: string;
  obstacles: string;
  results: string;
  lessons: string;
  skills: string[];
  tags: string[];
  aiSummary: string;
  isSample: boolean;
  aiAnalysis: StoryAnalysis | null;
  followUpQuestions?: FollowUpQuestion[];
  completeness: CompletenessInfo;
  createdAt: string;
  updatedAt: string;
}

export interface ExtractedExperienceDraft {
  title: string;
  organization: string;
  role: string;
  category: string;
  startDate: string;
  endDate: string;
  situation: string;
  challenge: string;
  task: string;
  actions: string;
  decisions: string;
  obstacles: string;
  results: string;
  lessons: string;
  skills: string[];
  tags: string[];
  aiSummary: string;
  missingNotes: string[];
}

export interface CompetencyLink {
  experienceId: string;
  status: 'confirmed' | 'suggested';
  rationale: string;
}

export interface Competency {
  id: string;
  name: string;
  category: string;
  description: string;
  links: CompetencyLink[];
}

export interface CompetencySuggestion {
  competencyId: string;
  experienceId: string;
  rationale: string;
}

export interface StructureBreakdownItem {
  section: string;
  summary: string;
}

export interface InterviewAnswer {
  id: string;
  question: string;
  experienceId: string;
  experienceTitleSnapshot?: string;
  targetRole: string;
  answerFormat: string;
  answerLength: string;
  generatedResponse: string;
  editedResponse: string;
  isAiDraft?: boolean;
  isSample?: boolean;
  breakdown: StructureBreakdownItem[] | Record<string, string>;
  keyPoints: string[];
  suggestions: string[];
  createdAt: string;
}

export interface PracticeQuestion {
  id: string;
  theme: string;
  question: string;
  whatInterviewersLookFor: string;
}

export interface PracticeDimension {
  name: string;
  rating: string;
  assessment: string;
}

export interface PracticeEvaluation {
  overallSummary: string;
  dimensions: PracticeDimension[];
  strengths: string[];
  improvements: string[];
}

export interface PracticeSession {
  id: string;
  targetRole: string;
  themes: string[];
  questions: PracticeQuestion[];
  answers: Array<{ questionId: string; answer: string }>;
  feedback: Record<string, PracticeEvaluation>;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  type: 'experience' | 'answer' | 'competency' | 'practice';
  label: string;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  goals: string[];
  industries: string[];
  onboardingCompleted: boolean;
  welcomeDismissed?: boolean;
}

export interface AppState {
  experiences: Experience[];
  competencies: Competency[];
  interviewAnswers: InterviewAnswer[];
  practiceSessions: PracticeSession[];
  activities: ActivityItem[];
  profile: UserProfile;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}
