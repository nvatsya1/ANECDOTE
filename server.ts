import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, type Schema } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

const EXPERIENCE_CATEGORIES = [
  'Internship',
  'Academic Project',
  'Leadership',
  'Research',
  'Team Collaboration',
  'Work',
  'Personal',
];

const ANSWER_LENGTH_GUIDES: Record<string, { duration: string; words: string }> = {
  Short: { duration: '30–45 sec', words: '80–120 words' },
  Standard: { duration: '60–90 sec', words: '150–230 words' },
  Extended: { duration: '2–3 min', words: '300–420 words' },
};

const STRICT_AI_SYSTEM_RULES = `You are the storytelling intelligence engine for Anecdote, a personal experience and behavioral interview platform.
NON-NEGOTIABLE RULES:
1. NEVER fabricate personal experiences, achievements, metrics, numbers, responsibilities, or outcomes that are not explicitly present in the user's input.
2. If a field or detail is not present in the user's text, leave it as an empty string "" or explicitly note that it is missing. Do NOT guess or invent.
3. Preserve the user's authentic voice and concrete facts. Avoid generic corporate buzzwords, fluff, and clichés.
4. Clearly distinguish confirmed user facts from your analytical suggestions or interpretations.
5. Prioritize specificity, clarity, honest reflection, and grounded storytelling.`;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateStructuredJson<T>({
  systemInstruction,
  userPrompt,
  responseSchema,
}: {
  systemInstruction: string;
  userPrompt: string;
  responseSchema: Schema;
}): Promise<T> {
  const ai = getGeminiClient();
  const delays = [1000, 2000];
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('AI_TIMEOUT')), 35000)
      );

      const apiPromise = ai.models.generateContent({
        model: MODEL_NAME,
        contents: userPrompt,
        config: {
          systemInstruction: `${STRICT_AI_SYSTEM_RULES}\n\n${systemInstruction}`,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });

      const response = await Promise.race([apiPromise, timeoutPromise]);
      const rawText = (response.text ?? '').trim();

      if (!rawText) {
        throw new Error('AI_EMPTY_RESPONSE');
      }

      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      return JSON.parse(cleaned) as T;
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable =
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('RESOURCE_EXHAUSTED');

      if (isRetryable && attempt < delays.length) {
        await new Promise((r) => setTimeout(r, delays[attempt]));
        continue;
      }
      break;
    }
  }

  throw lastError;
}

function formatExperienceContext(exp: Record<string, unknown>): string {
  const safeStr = (val: unknown) => (typeof val === 'string' ? val.slice(0, 4000) : '');
  const safeArr = (val: unknown) =>
    Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string').slice(0, 25) : [];

  return JSON.stringify(
    {
      title: safeStr(exp.title),
      organization: safeStr(exp.organization),
      role: safeStr(exp.role),
      category: safeStr(exp.category),
      dates: [safeStr(exp.startDate), safeStr(exp.endDate)].filter(Boolean).join(' - '),
      rawDescription: safeStr(exp.rawDescription),
      situation: safeStr(exp.situation),
      challenge: safeStr(exp.challenge),
      task: safeStr(exp.task),
      actions: safeStr(exp.actions),
      decisions: safeStr(exp.decisions),
      obstacles: safeStr(exp.obstacles),
      results: safeStr(exp.results),
      lessons: safeStr(exp.lessons),
      skills: safeArr(exp.skills),
      tags: safeArr(exp.tags),
    },
    null,
    2
  );
}

function handleAiError(res: Response, err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg === 'GEMINI_API_KEY_MISSING') {
    return res.status(503).json({
      error: 'AI features require a Gemini API key in Settings > Secrets before generating responses.',
    });
  }
  if (msg === 'AI_TIMEOUT') {
    return res.status(504).json({
      error: 'The AI request took too long to respond. Your saved data is intact—please try again.',
    });
  }
  if (msg === 'AI_EMPTY_RESPONSE' || err instanceof SyntaxError) {
    return res.status(502).json({
      error: 'The AI returned an incomplete response. Your data was not changed—please try again.',
    });
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return res.status(403).json({
      error: 'The configured Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
    });
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({
      error: 'AI rate limit reached. Please wait a few moments and try again.',
    });
  }
  return res.status(500).json({
    error: 'Unable to complete the AI request right now. Please try again shortly.',
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // 1. Extract structured fields from raw text
  app.post('/api/ai/extract', async (req: Request, res: Response) => {
    try {
      const rawText = typeof req.body?.rawText === 'string' ? req.body.rawText.trim() : '';
      if (rawText.length < 20 || rawText.length > 10000) {
        return res.status(400).json({ error: 'Please provide between 20 and 10,000 characters of notes.' });
      }

      const result = await generateStructuredJson<Record<string, unknown>>({
        systemInstruction: `Extract structured experience fields from the user's raw text.
Category MUST be one of: ${EXPERIENCE_CATEGORIES.join(', ')}.
If a field is NOT clearly stated in the text, return an empty string "" (or empty array []). NEVER guess dates, metrics, or outcomes.
Include missingNotes listing important details (like results or specific actions) that were not present in the user's input.`,
        userPrompt: `Extract a structured experience draft from this raw description:\n\n"""\n${rawText}\n"""`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            organization: { type: Type.STRING },
            role: { type: Type.STRING },
            category: { type: Type.STRING },
            startDate: { type: Type.STRING },
            endDate: { type: Type.STRING },
            situation: { type: Type.STRING },
            challenge: { type: Type.STRING },
            task: { type: Type.STRING },
            actions: { type: Type.STRING },
            decisions: { type: Type.STRING },
            obstacles: { type: Type.STRING },
            results: { type: Type.STRING },
            lessons: { type: Type.STRING },
            skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            aiSummary: { type: Type.STRING },
            missingNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'title',
            'organization',
            'role',
            'category',
            'situation',
            'challenge',
            'task',
            'actions',
            'results',
            'skills',
            'tags',
            'aiSummary',
          ],
        },
      });

      if (typeof result.category !== 'string' || !EXPERIENCE_CATEGORIES.includes(result.category)) {
        result.category = 'Work';
      }

      return res.json(result);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 2. Story Intelligence 9-part analysis
  app.post('/api/ai/analyze', async (req: Request, res: Response) => {
    try {
      const experience = req.body?.experience;
      if (!experience || typeof experience !== 'object') {
        return res.status(400).json({ error: 'Valid experience data is required.' });
      }

      const result = await generateStructuredJson<Record<string, unknown>>({
        systemInstruction: `Perform an honest, rigorous editorial analysis of the user's experience record.
In the 9-part breakdown, synthesize ONLY what is actually evidenced in the record. If an element (like Decisions, Impact, or Lessons) is missing or weak, explicitly say "Not yet specified in your record" rather than inventing it.
Identify missing information, highlight vague or unsupported claims, suggest concrete places where specific examples would strengthen credibility, list transferable skills, recommend 2-3 alternative interview framings, and write a crisp 1-2 sentence professional summary grounded solely in verified facts.`,
        userPrompt: `Analyze this saved experience:\n${formatExperienceContext(experience)}`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            breakdown: {
              type: Type.OBJECT,
              properties: {
                situation: { type: Type.STRING },
                challenge: { type: Type.STRING },
                task: { type: Type.STRING },
                action: { type: Type.STRING },
                result: { type: Type.STRING },
                skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                decisions: { type: Type.STRING },
                impact: { type: Type.STRING },
                lessons: { type: Type.STRING },
              },
              required: ['situation', 'challenge', 'task', 'action', 'result', 'skills', 'decisions', 'impact', 'lessons'],
            },
            missingInfo: { type: Type.ARRAY, items: { type: Type.STRING } },
            vagueClaims: { type: Type.ARRAY, items: { type: Type.STRING } },
            exampleOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
            transferableSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            alternativeFramings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  angle: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ['angle', 'explanation'],
              },
            },
            professionalSummary: { type: Type.STRING },
            completenessExplanation: { type: Type.STRING },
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
        },
      });

      return res.json(result);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 3. Follow-up clarifying questions
  app.post('/api/ai/follow-up-questions', async (req: Request, res: Response) => {
    try {
      const experience = req.body?.experience;
      if (!experience || typeof experience !== 'object') {
        return res.status(400).json({ error: 'Valid experience data is required.' });
      }

      const result = await generateStructuredJson<{ questions: unknown[] }>({
        systemInstruction: `Generate 3 to 5 specific, thoughtful follow-up questions to help the user fill gaps or sharpen details in this experience.
targetField must be one of: situation, challenge, task, actions, decisions, obstacles, results, lessons.
Keep questions direct, conversational, and grounded in what the user already wrote.`,
        userPrompt: `Generate follow-up questions for this experience:\n${formatExperienceContext(experience)}`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  targetField: { type: Type.STRING },
                  question: { type: Type.STRING },
                  whyItMatters: { type: Type.STRING },
                },
                required: ['id', 'targetField', 'question', 'whyItMatters'],
              },
            },
          },
          required: ['questions'],
        },
      });

      return res.json(result);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 4. Recommend strongest experience for an interview question
  app.post('/api/ai/recommend', async (req: Request, res: Response) => {
    try {
      const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
      const experiences = Array.isArray(req.body?.experiences) ? req.body.experiences : [];

      if (!question || experiences.length === 0) {
        return res.status(400).json({ error: 'A question and at least one experience are required.' });
      }

      const catalog = experiences.slice(0, 40).map((e: Record<string, unknown>) => ({
        id: e.id,
        title: e.title,
        role: e.role,
        organization: e.organization,
        category: e.category,
        summary: e.aiSummary || String(e.rawDescription || e.situation || '').slice(0, 220),
        challenge: String(e.challenge || '').slice(0, 160),
        results: String(e.results || '').slice(0, 160),
        skills: Array.isArray(e.skills) ? e.skills : [],
      }));

      const result = await generateStructuredJson<Record<string, unknown>>({
        systemInstruction: `Select the single most relevant experience ID from the user's archive to answer the interview question.
Only pick an ID that exists in the provided list. Explain concisely why it fits and note any caveats (e.g. if results are still missing).`,
        userPrompt: `Interview Question: "${question}"\n\nUser Archive:\n${JSON.stringify(catalog, null, 2)}`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedExperienceId: { type: Type.STRING },
            rationale: { type: Type.STRING },
            alternativeId: { type: Type.STRING },
            caveat: { type: Type.STRING },
          },
          required: ['recommendedExperienceId', 'rationale'],
        },
      });

      return res.json(result);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 5. Generate grounded behavioral interview answer
  app.post('/api/ai/generate-answer', async (req: Request, res: Response) => {
    try {
      const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
      const experience = req.body?.experience;
      const format = typeof req.body?.format === 'string' ? req.body.format : 'STAR';
      const length = typeof req.body?.length === 'string' ? req.body.length : 'Standard';
      const targetRole = typeof req.body?.targetRole === 'string' ? req.body.targetRole.trim() : 'General Professional';

      if (!question || !experience || typeof experience !== 'object') {
        return res.status(400).json({ error: 'Question and experience record are required.' });
      }

      const lengthGuide = ANSWER_LENGTH_GUIDES[length] || ANSWER_LENGTH_GUIDES.Standard;

      const result = await generateStructuredJson<Record<string, unknown>>({
        systemInstruction: `Craft an authentic, spoken behavioral interview answer using ONLY facts present in the selected experience.
CRITICAL: NEVER invent numbers, percentages, team sizes, timelines, or outcomes not present in the experience. If a useful detail (like quantified impact) is missing, frame the outcome honestly using what is known and note the gap in suggestedImprovements.
Format: ${format}
Target Length: ${length} (${lengthGuide.duration}, roughly ${lengthGuide.words})
Target Role/Industry: ${targetRole}
Write in natural first-person ("I...") suitable for speaking aloud—clear, grounded, zero corporate clichés.`,
        userPrompt: `Interview Question: "${question}"\n\nSelected Experience:\n${formatExperienceContext(experience)}`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            response: { type: Type.STRING },
            structureBreakdown: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  section: { type: Type.STRING },
                  summary: { type: Type.STRING },
                },
                required: ['section', 'summary'],
              },
            },
            keyPointsToEmphasize: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
            groundingNote: { type: Type.STRING },
          },
          required: ['response', 'structureBreakdown', 'keyPointsToEmphasize', 'suggestedImprovements'],
        },
      });

      return res.json(result);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 6. Analyze competencies across archive (always suggestions, never confirmed)
  app.post('/api/ai/analyze-competencies', async (req: Request, res: Response) => {
    try {
      const experiences = Array.isArray(req.body?.experiences) ? req.body.experiences : [];
      const competencies = Array.isArray(req.body?.competencies) ? req.body.competencies : [];

      if (experiences.length === 0 || competencies.length === 0) {
        return res.status(400).json({ error: 'Experiences and competencies are required.' });
      }

      const compList = competencies.slice(0, 30).map((c: Record<string, unknown>) => ({
        id: c.id,
        name: c.name,
        description: c.description,
      }));
      const expList = experiences.slice(0, 30).map((e: Record<string, unknown>) => ({
        id: e.id,
        title: e.title,
        role: e.role,
        situation: e.situation,
        challenge: e.challenge,
        actions: e.actions,
        decisions: e.decisions,
        results: e.results,
      }));

      const result = await generateStructuredJson<{ suggestions: unknown[] }>({
        systemInstruction: `Review the user's experiences and suggest high-signal competency links from the provided competency list.
Only suggest a link when there is concrete behavioral evidence in the experience—not merely because a buzzword appears.
Return concise, evidence-based rationales. Limit to the strongest 12 suggestions total.`,
        userPrompt: `Competencies:\n${JSON.stringify(compList)}\n\nExperiences:\n${JSON.stringify(expList)}`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  competencyId: { type: Type.STRING },
                  experienceId: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                },
                required: ['competencyId', 'experienceId', 'rationale'],
              },
            },
          },
          required: ['suggestions'],
        },
      });

      return res.json(result);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 7. Generate tailored practice questions
  app.post('/api/ai/practice-questions', async (req: Request, res: Response) => {
    try {
      const targetRole = typeof req.body?.targetRole === 'string' ? req.body.targetRole.trim() : 'General Professional';
      const themes = Array.isArray(req.body?.themes) ? req.body.themes.filter((t: unknown) => typeof t === 'string') : [];
      const count = Math.min(5, Math.max(1, Number(req.body?.count) || 3));

      if (themes.length === 0) {
        return res.status(400).json({ error: 'Please select at least one interview theme.' });
      }

      const result = await generateStructuredJson<{ questions: unknown[] }>({
        systemInstruction: `Generate exactly ${count} realistic, sharp behavioral interview questions tailored to the target role and selected themes.
Avoid robotic phrasing. Questions should invite concrete past examples ("Tell me about a time...").`,
        userPrompt: `Target Role/Industry: ${targetRole}\nSelected Themes: ${themes.join(', ')}\nQuestion Count: ${count}`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  theme: { type: Type.STRING },
                  question: { type: Type.STRING },
                  whatInterviewersLookFor: { type: Type.STRING },
                },
                required: ['id', 'theme', 'question', 'whatInterviewersLookFor'],
              },
            },
          },
          required: ['questions'],
        },
      });

      return res.json({ questions: (result.questions || []).slice(0, count) });
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 8. Evaluate practice answer across 7 qualitative dimensions
  app.post('/api/ai/evaluate-answer', async (req: Request, res: Response) => {
    try {
      const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
      const answer = typeof req.body?.answer === 'string' ? req.body.answer.trim() : '';
      const targetRole = typeof req.body?.targetRole === 'string' ? req.body.targetRole.trim() : 'General Professional';

      if (!question || answer.length < 15) {
        return res.status(400).json({ error: 'Please enter a fuller answer before evaluating.' });
      }

      const result = await generateStructuredJson<Record<string, unknown>>({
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
        userPrompt: `Target Role: ${targetRole}\nQuestion: "${question}"\nUser's Answer:\n"""\n${answer.slice(0, 8000)}\n"""`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallSummary: { type: Type.STRING },
            dimensions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  rating: { type: Type.STRING },
                  assessment: { type: Type.STRING },
                },
                required: ['name', 'rating', 'assessment'],
              },
            },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['overallSummary', 'dimensions', 'strengths', 'improvements'],
        },
      });

      return res.json(result);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // Dev vs Prod frontend serving
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Anecdote server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Anecdote server:', err);
  process.exit(1);
});
