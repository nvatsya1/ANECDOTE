import type { CompletenessInfo, CompletenessStatus, Experience } from '../types';

export function calculateCompleteness(exp: Partial<Experience>): CompletenessInfo {
  const checks = [
    {
      key: 'basics',
      label: 'Role & Organization',
      filled: Boolean(exp.organization?.trim() || exp.role?.trim()),
      weight: 10,
    },
    {
      key: 'situation',
      label: 'Situation & Context',
      filled: Boolean(exp.situation?.trim() && exp.situation.trim().length > 20),
      weight: 15,
    },
    {
      key: 'challenge',
      label: 'Challenge / Problem',
      filled: Boolean(exp.challenge?.trim() && exp.challenge.trim().length > 15),
      weight: 15,
    },
    {
      key: 'task',
      label: 'Responsibilities / Task',
      filled: Boolean(exp.task?.trim() && exp.task.trim().length > 15),
      weight: 10,
    },
    {
      key: 'actions',
      label: 'Specific Actions Taken',
      filled: Boolean(exp.actions?.trim() && exp.actions.trim().length > 30),
      weight: 20,
    },
    {
      key: 'decisions',
      label: 'Decisions & Trade-offs',
      filled: Boolean(exp.decisions?.trim() && exp.decisions.trim().length > 15),
      weight: 10,
    },
    {
      key: 'results',
      label: 'Results & Impact',
      filled: Boolean(exp.results?.trim() && exp.results.trim().length > 20),
      weight: 12,
    },
    {
      key: 'lessons',
      label: 'Lessons Learned',
      filled: Boolean(exp.lessons?.trim() && exp.lessons.trim().length > 15),
      weight: 8,
    },
  ];

  let score = 0;
  const presentFields: string[] = [];
  const missingFields: string[] = [];

  for (const c of checks) {
    if (c.filled) {
      score += c.weight;
      presentFields.push(c.label);
    } else {
      missingFields.push(c.label);
    }
  }

  let status: CompletenessStatus = 'Needs Detail';
  if (score >= 80) status = 'Complete';
  else if (score >= 50) status = 'Developing';

  return { score, presentFields, missingFields, status };
}
