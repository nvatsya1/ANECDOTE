import type { Competency, NavDestination } from '../types';

export const EXPERIENCE_CATEGORIES = [
  'Internship',
  'Academic Project',
  'Leadership',
  'Research',
  'Team Collaboration',
  'Work',
  'Personal',
];

export const ANSWER_FORMATS = [
  { id: 'STAR', label: 'STAR', desc: 'Situation, Task, Action, Result' },
  { id: 'CAR', label: 'CAR', desc: 'Context, Action, Result' },
  { id: 'Conversational', label: 'Conversational', desc: 'Natural, fluid storytelling' },
  { id: 'Executive', label: 'Executive', desc: 'Concise, impact-oriented' },
];

export const ANSWER_LENGTHS = [
  { id: 'Short', label: 'Short', duration: '30–45 sec', words: '80–120 words' },
  { id: 'Standard', label: 'Standard', duration: '60–90 sec', words: '150–230 words' },
  { id: 'Extended', label: 'Extended', duration: '2–3 min', words: '300–420 words' },
];

export const INITIAL_COMPETENCIES: Array<Omit<Competency, 'links'>> = [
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

export const SAMPLE_QUESTIONS = [
  'Tell me about a time you had to make a difficult technical or product trade-off.',
  'Describe a situation where a team project went off track and how you responded.',
  'Tell me about a time you resolved a disagreement among teammates or stakeholders.',
  'Share an example of when you took ownership of an ambiguous problem.',
  'Tell me about a time you had to learn something quickly under a tight deadline.',
];

export const INDUSTRY_OPTIONS = [
  'Software Engineering',
  'Product Management',
  'Data Science & AI',
  'Consulting',
  'Finance & Strategy',
  'Design & Research',
  'Operations & Leadership',
];

export const GOAL_OPTIONS = [
  'Prepare for upcoming behavioral interviews',
  'Organize past internships and projects',
  'Identify my strongest competencies and gaps',
  'Articulate impact without sounding rehearsed',
];

export interface DestinationGuide {
  id: Exclude<NavDestination, 'settings'>;
  name: string;
  summary: string;
}

export const DESTINATION_GUIDES: DestinationGuide[] = [
  {
    id: 'overview',
    name: 'Overview',
    summary: 'Your home base showing story readiness, competency coverage, and what to work on next.',
  },
  {
    id: 'archive',
    name: 'My Archive',
    summary: 'Your personal library of jobs, projects, and leadership stories—saved as structured facts.',
  },
  {
    id: 'intelligence',
    name: 'Story Intelligence',
    summary: 'Breaks down an experience, flags missing context or vague claims, and asks follow-up questions.',
  },
  {
    id: 'studio',
    name: 'Interview Studio',
    summary: 'Drafts spoken-ready behavioral answers using only facts from the story you select.',
  },
  {
    id: 'map',
    name: 'Story Map',
    summary: 'Shows which stories prove each competency. AI suggestions wait for your confirmation.',
  },
  {
    id: 'practice',
    name: 'Practice Room',
    summary: 'Generates realistic interview questions so you can rehearse and get structured feedback.',
  },
];
