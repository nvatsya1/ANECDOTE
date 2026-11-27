import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Mic,
  Check,
  AlertCircle,
  Save,
  RefreshCw,
  Loader2,
  Trash2,
  X,
  Info,
  Plus,
} from 'lucide-react';
import type { Experience, FollowUpQuestion, ToastMessage } from '../types';
import { calculateCompleteness } from '../services/completeness';
import { aiService } from '../services/ai';
import { CompletenessBadge, OriginBadge, SampleBadge } from './SharedUI';

interface StoryIntelligenceViewProps {
  experiences: Experience[];
  initialExperienceId: string | null;
  onUpdateExperience: (updated: Experience, activityLabel?: string) => void;
  onUseInStudio: (id: string) => void;
  onAddExperience: () => void;
  notify: (message: string, type?: ToastMessage['type']) => void;
}

export function StoryIntelligenceView({
  experiences,
  initialExperienceId,
  onUpdateExperience,
  onUseInStudio,
  onAddExperience,
  notify,
}: StoryIntelligenceViewProps) {
  const [selectedId, setSelectedId] = useState(initialExperienceId || experiences[0]?.id || '');
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [followUpQuestions, setFollowUpQuestions] = useState<FollowUpQuestion[]>([]);
  const [followUpAnswers, setFollowUpAnswers] = useState<Record<string, string>>({});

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
  }, [experience?.id, experience?.followUpQuestions]);

  const handleRunAnalysis = async () => {
    if (!experience) return;
    setAnalyzing(true);
    try {
      const [analysis, questions] = await Promise.all([
        aiService.analyzeExperience(experience),
        aiService.generateFollowUpQuestions(experience),
      ]);
      const updated: Experience = {
        ...experience,
        aiAnalysis: analysis,
        followUpQuestions: questions,
        updatedAt: new Date().toISOString(),
      };
      onUpdateExperience(updated, `Analyzed "${experience.title}" in Story Intelligence`);
      setFollowUpQuestions(questions);
      notify('Story Intelligence analysis complete.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Analysis failed.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClearAnalysis = () => {
    if (!experience) return;
    const updated: Experience = {
      ...experience,
      aiAnalysis: null,
      followUpQuestions: [],
    };
    onUpdateExperience(updated);
    setFollowUpQuestions([]);
    notify('AI analysis cleared. Your saved experience facts are unchanged.', 'success');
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
      notify(err instanceof Error ? err.message : 'Could not generate questions.', 'error');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleDismissQuestion = (qId: string) => {
    if (!experience) return;
    const nextQuestions = followUpQuestions.filter((q) => q.id !== qId);
    setFollowUpQuestions(nextQuestions);
    onUpdateExperience({ ...experience, followUpQuestions: nextQuestions });
  };

  const handleSaveSummary = () => {
    if (!experience?.aiAnalysis?.professionalSummary) return;
    const updated: Experience = {
      ...experience,
      aiSummary: experience.aiAnalysis.professionalSummary,
      updatedAt: new Date().toISOString(),
    };
    onUpdateExperience(updated, `Confirmed summary for "${experience.title}"`);
    notify('Summary confirmed and saved to your experience record.', 'success');
  };

  const handleIncorporateAnswer = (q: FollowUpQuestion) => {
    const answerText = (followUpAnswers[q.id] || '').trim();
    if (!answerText || !experience) return;

    const validFields = [
      'situation',
      'challenge',
      'task',
      'actions',
      'decisions',
      'obstacles',
      'results',
      'lessons',
    ] as const;
    type EditableField = (typeof validFields)[number];
    const field: EditableField = validFields.includes(q.targetField as EditableField)
      ? (q.targetField as EditableField)
      : 'actions';

    const existing = experience[field] || '';
    const merged = existing ? `${existing}\n\n${answerText}` : answerText;

    const baseUpdated: Experience = {
      ...experience,
      [field]: merged,
      followUpQuestions: followUpQuestions.filter((item) => item.id !== q.id),
      updatedAt: new Date().toISOString(),
    };
    baseUpdated.completeness = calculateCompleteness(baseUpdated);
    onUpdateExperience(baseUpdated, `Enriched ${field} on "${experience.title}"`);
    setFollowUpAnswers((prev) => ({ ...prev, [q.id]: '' }));
    notify(`Added your answer to "${field}" and updated completeness.`, 'success');
  };

  if (experiences.length === 0) {
    return (
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-12 text-center space-y-3">
        <Sparkles className="w-8 h-8 text-[#438DFF] mx-auto" />
        <h2 className="text-base font-semibold text-[#F1F4F9]">No Experiences to Analyze Yet</h2>
        <p className="text-xs text-[#929BAA] max-w-md mx-auto">
          Add an experience in My Archive first. Story Intelligence will then help you spot missing context, vague claims, and follow-up details.
        </p>
        <button
          type="button"
          onClick={onAddExperience}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md"
        >
          <Plus className="w-3.5 h-3.5" /> Add First Experience
        </button>
      </div>
    );
  }

  const analysis = experience?.aiAnalysis;
  const comp = experience?.completeness || {
    score: 0,
    presentFields: [],
    missingFields: [],
    status: 'Needs Detail' as const,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#222A36]">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Story Intelligence</p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Diagnostic Story Analysis</h1>
          <p className="text-sm text-[#929BAA] mt-1">
            Inspect an experience for gaps, vague claims, and stronger interview angles—grounded strictly in what you wrote.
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
                {e.isSample ? `[Sample] ${e.title}` : e.title} ({e.completeness?.score || 0}%)
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={analyzing}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-50 text-white rounded-md transition-colors"
          >
            {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {analyzing ? 'Analyzing Story...' : analysis ? 'Re-Run Analysis' : 'Run Diagnostic Analysis'}
          </button>

          {analysis && (
            <button
              type="button"
              onClick={handleClearAnalysis}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0E1219] hover:text-red-400 text-[#929BAA] border border-[#222A36] rounded-md"
              title="Discard AI analysis"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Analysis
            </button>
          )}

          {experience && (
            <button
              type="button"
              onClick={() => onUseInStudio(experience.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#131923] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
            >
              <Mic className="w-3.5 h-3.5 text-[#438DFF]" />
              Draft Answer
            </button>
          )}
        </div>
      </div>

      {/* Contextual Guidance */}
      <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36] flex items-start gap-2.5 text-xs text-[#929BAA]">
        <Info className="w-4 h-4 text-[#438DFF] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#F1F4F9]">How Story Intelligence works:</strong> AI evaluates only the facts saved in your archive record. Missing information stays flagged as missing so you can supply authentic details—nothing is invented on your behalf.
        </span>
      </div>

      {/* Completeness Card */}
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-lg bg-[#0E1219] border border-[#222A36] flex flex-col items-center justify-center shrink-0">
              <span className="text-lg font-semibold text-[#F1F4F9] tabular-nums">{comp.score}%</span>
              <span className="text-[9px] uppercase tracking-wider text-[#929BAA]">Ready</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-[#F1F4F9]">{experience?.title}</h2>
                {experience?.isSample ? <SampleBadge /> : <OriginBadge kind="user" />}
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
              Your Saved Facts ({comp.presentFields.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {comp.presentFields.map((f) => (
                <span
                  key={f}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded bg-[#2E9E6B]/10 border border-[#2E9E6B]/25 text-[#2E9E6B]"
                >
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
                  <span
                    key={f}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded bg-[#D99B26]/10 border border-[#D99B26]/25 text-[#D99B26]"
                  >
                    <AlertCircle className="w-3 h-3" /> {f}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {!analysis ? (
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-10 text-center">
          <Sparkles className="w-7 h-7 text-[#438DFF] mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-[#F1F4F9]">Ready for Diagnostic Analysis</h3>
          <p className="text-xs text-[#929BAA] mt-1 max-w-md mx-auto leading-relaxed">
            Run Story Intelligence to inspect a 9-part editorial breakdown, detect unsupported claims, uncover transferable skills, and generate follow-up questions.
          </p>
          <button
            type="button"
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
          <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="text-[11px] uppercase tracking-wider text-[#438DFF] font-medium">
                  AI-Synthesized Summary
                </div>
                <OriginBadge kind="ai-draft" />
              </div>
              <p className="text-sm text-[#F1F4F9] leading-relaxed">{analysis.professionalSummary}</p>
            </div>
            <button
              type="button"
              onClick={handleSaveSummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md shrink-0"
            >
              <Save className="w-3.5 h-3.5 text-[#438DFF]" />
              Confirm & Save Summary
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs uppercase tracking-wider text-[#929BAA] font-semibold">
                9-Part Editorial Breakdown
              </h2>
              <OriginBadge kind="ai-draft" />
            </div>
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
              Answer any prompt to add real details directly into your archive record, or dismiss questions that do not apply.
            </p>
          </div>
          <button
            type="button"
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
            Run an analysis or click &quot;Generate Questions&quot; to get targeted prompts for this experience.
          </p>
        ) : (
          <div className="space-y-4">
            {followUpQuestions.map((q) => (
              <div key={q.id} className="p-4 rounded-md bg-[#0E1219] border border-[#222A36] space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-[#F1F4F9]">{q.question}</p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 text-[10px] uppercase rounded bg-[#131923] border border-[#222A36] text-[#929BAA]">
                      {q.targetField}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDismissQuestion(q.id)}
                      className="p-1 text-[#5A6577] hover:text-[#F1F4F9]"
                      title="Dismiss question"
                      aria-label="Dismiss question"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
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
                    type="button"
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
