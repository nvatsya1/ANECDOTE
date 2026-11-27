import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Wand2,
  Copy,
  RefreshCw,
  Save,
  CheckCircle2,
  Lightbulb,
  Trash2,
  Loader2,
  X,
  Plus,
  Mic,
} from 'lucide-react';
import type {
  Experience,
  InterviewAnswer,
  StructureBreakdownItem,
  ToastMessage,
} from '../types';
import { ANSWER_FORMATS, ANSWER_LENGTHS, SAMPLE_QUESTIONS } from '../data/constants';
import { aiService } from '../services/ai';
import { OriginBadge, SampleBadge, estimateSpeakingTime } from './SharedUI';

interface InterviewStudioViewProps {
  experiences: Experience[];
  interviewAnswers: InterviewAnswer[];
  initialExperienceId: string | null;
  onSaveAnswer: (record: InterviewAnswer, isUpdating: boolean) => void;
  onDeleteAnswer: (id: string) => void;
  onAddExperience: () => void;
  notify: (message: string, type?: ToastMessage['type']) => void;
}

export function InterviewStudioView({
  experiences,
  interviewAnswers,
  initialExperienceId,
  onSaveAnswer,
  onDeleteAnswer,
  onAddExperience,
  notify,
}: InterviewStudioViewProps) {
  const [question, setQuestion] = useState(SAMPLE_QUESTIONS[0]);
  const [selectedExpId, setSelectedExpId] = useState(initialExperienceId || experiences[0]?.id || '');
  const [format, setFormat] = useState('STAR');
  const [length, setLength] = useState('Standard');
  const [targetRole, setTargetRole] = useState('Software Engineer');

  const [recommending, setRecommending] = useState(false);
  const [recommendation, setRecommendation] = useState<{
    recommendedExperienceId: string;
    rationale: string;
    caveat?: string;
  } | null>(null);
  const [generating, setGenerating] = useState(false);

  const [draftText, setDraftText] = useState('');
  const [isAiDraft, setIsAiDraft] = useState(false);
  const [breakdown, setBreakdown] = useState<StructureBreakdownItem[]>([]);
  const [keyPoints, setKeyPoints] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'breakdown' | 'keypoints' | 'improvements' | 'reference'>('breakdown');
  const [editingAnswerId, setEditingAnswerId] = useState<string | null>(null);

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
      notify(err instanceof Error ? err.message : 'Could not recommend experience.', 'error');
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
      setIsAiDraft(true);
      setBreakdown(res.structureBreakdown || []);
      setKeyPoints(res.keyPointsToEmphasize || []);
      setSuggestions(res.suggestedImprovements || []);
      setEditingAnswerId(null);
      notify('AI draft created strictly from your saved experience facts. Review and edit before saving.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Answer generation failed.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleDiscardDraft = () => {
    setDraftText('');
    setIsAiDraft(false);
    setBreakdown([]);
    setKeyPoints([]);
    setSuggestions([]);
    setEditingAnswerId(null);
    notify('Draft cleared.', 'info');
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
    const existing = editingAnswerId
      ? interviewAnswers.find((a) => a.id === editingAnswerId)
      : undefined;

    const record: InterviewAnswer = {
      id: editingAnswerId || `ans-${Date.now()}`,
      question: question.trim(),
      experienceId: selectedExperience.id,
      experienceTitleSnapshot: selectedExperience.title,
      targetRole: targetRole.trim(),
      answerFormat: format,
      answerLength: length,
      generatedResponse: existing?.generatedResponse || draftText,
      editedResponse: draftText,
      isAiDraft: false,
      isSample: existing?.isSample ?? false,
      breakdown,
      keyPoints,
      suggestions,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    onSaveAnswer(record, Boolean(editingAnswerId));
    setEditingAnswerId(record.id);
    setIsAiDraft(false);
    notify(editingAnswerId ? 'Saved changes to answer.' : 'Answer saved to Interview Studio.', 'success');
  };

  const handleLoadSaved = (ans: InterviewAnswer) => {
    setQuestion(ans.question);
    if (experiences.some((e) => e.id === ans.experienceId)) {
      setSelectedExpId(ans.experienceId);
    }
    setFormat(ans.answerFormat);
    setLength(ans.answerLength);
    setTargetRole(ans.targetRole || '');
    setDraftText(ans.editedResponse || ans.generatedResponse || '');
    setIsAiDraft(false);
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

  if (experiences.length === 0) {
    return (
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-12 text-center space-y-3">
        <Mic className="w-8 h-8 text-[#438DFF] mx-auto" />
        <h2 className="text-base font-semibold text-[#F1F4F9]">Add an Experience to Start Drafting Answers</h2>
        <p className="text-xs text-[#929BAA] max-w-md mx-auto">
          Interview Studio drafts authentic responses using only facts saved in My Archive. Add your first experience to begin.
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

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-[#222A36]">
        <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Interview Studio</p>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Behavioral Answer Workspace</h1>
        <p className="text-sm text-[#929BAA] mt-1">
          Shape authentic, spoken responses grounded strictly in your saved experiences—never invented achievements.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Controls */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5 space-y-4">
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
                    {e.isSample ? `[Sample] ${e.title}` : e.title} ({e.category})
                  </option>
                ))}
              </select>
              {selectedExperience?.isSample && (
                <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#D99B26]">
                  <SampleBadge label="Using Sample Story" />
                  <span>Select one of your own stories once added.</span>
                </div>
              )}
              {recommendation && (
                <div className="mt-2 p-2.5 rounded bg-[#438DFF]/10 border border-[#438DFF]/25 text-[11px] text-[#F1F4F9] leading-relaxed flex items-start justify-between gap-2">
                  <div>
                    <span className="font-medium text-[#438DFF]">AI Suggestion: </span>
                    {recommendation.rationale}
                    {recommendation.caveat && <div className="text-[#D99B26] mt-1">Note: {recommendation.caveat}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => setRecommendation(null)}
                    className="p-0.5 text-[#929BAA] hover:text-[#F1F4F9]"
                    aria-label="Dismiss recommendation"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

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
              {generating ? 'Drafting Grounded Answer...' : 'Generate Answer Draft'}
            </button>
          </div>
        </div>

        {/* Right Workspace */}
        <div className="xl:col-span-7 space-y-4">
          <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#222A36]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold text-[#F1F4F9]">Answer Editor</span>
                {draftText.trim() && (
                  isAiDraft ? <OriginBadge kind="ai-draft" /> : <OriginBadge kind="confirmed" />
                )}
                <span className="text-[11px] text-[#929BAA] tabular-nums">
                  {timing.words} words · {timing.label} speaking time
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {draftText.trim() && (
                  <button
                    type="button"
                    onClick={handleDiscardDraft}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#929BAA] hover:text-red-400 bg-[#0E1219] border border-[#222A36] rounded-md"
                  >
                    <X className="w-3.5 h-3.5" /> Discard
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!draftText.trim()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#929BAA] hover:text-[#F1F4F9] bg-[#0E1219] border border-[#222A36] rounded-md disabled:opacity-40"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={generating || !selectedExperience}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#929BAA] hover:text-[#F1F4F9] bg-[#0E1219] border border-[#222A36] rounded-md disabled:opacity-40"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} /> Regenerate
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!draftText.trim()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md disabled:opacity-40"
                >
                  <Save className="w-3.5 h-3.5" /> {editingAnswerId ? 'Update Saved' : 'Save Answer'}
                </button>
              </div>
            </div>

            <textarea
              rows={11}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Configure your question and story on the left, then click Generate Answer Draft—or write your own response directly here."
              className="w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md p-4 text-sm text-[#F1F4F9] leading-relaxed outline-none resize-y"
            />

            <div className="mt-4 pt-3 border-t border-[#222A36]">
              <div className="flex flex-wrap gap-4 border-b border-[#222A36] mb-3">
                {(
                  [
                    ['breakdown', 'Structure Breakdown'],
                    ['keypoints', 'Key Points'],
                    ['improvements', 'Suggestions'],
                    ['reference', 'Original Story Reference'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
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
                    <p className="text-xs text-[#929BAA]">Generate an answer draft to see its structural breakdown.</p>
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
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#F1F4F9]">{selectedExperience.title}</span>
                    {selectedExperience.isSample ? <SampleBadge /> : <OriginBadge kind="user" />}
                  </div>
                  {selectedExperience.situation && (
                    <div>
                      <span className="text-[#929BAA]">Situation:</span> {selectedExperience.situation}
                    </div>
                  )}
                  {selectedExperience.actions && (
                    <div>
                      <span className="text-[#929BAA]">Actions:</span> {selectedExperience.actions}
                    </div>
                  )}
                  {selectedExperience.decisions && (
                    <div>
                      <span className="text-[#929BAA]">Decisions:</span> {selectedExperience.decisions}
                    </div>
                  )}
                  {selectedExperience.results && (
                    <div>
                      <span className="text-[#929BAA]">Results:</span> {selectedExperience.results}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
            <h2 className="text-sm font-semibold text-[#F1F4F9] mb-3">
              Saved Interview Answers ({interviewAnswers.length})
            </h2>
            {interviewAnswers.length === 0 ? (
              <p className="text-xs text-[#929BAA]">
                Saved answers will appear here so you can refine and compare versions across questions.
              </p>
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
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-medium text-[#F1F4F9] truncate">{ans.question}</span>
                          {ans.isSample && <SampleBadge />}
                        </div>
                        <div className="text-[11px] text-[#929BAA] mt-0.5 flex flex-wrap items-center gap-2">
                          <span>{exp?.title || ans.experienceTitleSnapshot || 'Archived experience'}</span>
                          <span>·</span>
                          <span>{ans.answerFormat}</span>
                          <span>·</span>
                          <span>{ans.answerLength}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleLoadSaved(ans)}
                          className="px-2.5 py-1 text-[11px] font-medium bg-[#131923] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded"
                        >
                          Load
                        </button>
                        <button
                          type="button"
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
