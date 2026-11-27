import React, { useState, useEffect } from 'react';
import { Sparkles, FileText, Wand2, Save, X, Loader2 } from 'lucide-react';
import type { Experience, ToastMessage } from '../types';
import { EXPERIENCE_CATEGORIES } from '../data/constants';
import { calculateCompleteness } from '../services/completeness';
import { aiService } from '../services/ai';

interface ExperienceModalProps {
  open: boolean;
  initialExperience: Experience | null;
  onClose: () => void;
  onSave: (record: Experience, isEditing: boolean) => void;
  notify: (message: string, type?: ToastMessage['type']) => void;
}

interface FormState {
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
  skillsText: string;
  tagsText: string;
  aiSummary: string;
  isSample: boolean;
}

const EMPTY_FORM: FormState = {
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

export function ExperienceModal({
  open,
  initialExperience,
  onClose,
  onSave,
  notify,
}: ExperienceModalProps) {
  const isEditing = Boolean(initialExperience?.id);
  const [mode, setMode] = useState<'extract' | 'manual'>(isEditing ? 'manual' : 'extract');
  const [rawPaste, setRawPaste] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractNotes, setExtractNotes] = useState<string[]>([]);
  const [fromAiExtract, setFromAiExtract] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  useEffect(() => {
    if (open) {
      if (initialExperience) {
        setMode('manual');
        setFromAiExtract(false);
        setExtractNotes([]);
        setForm({
          ...EMPTY_FORM,
          ...initialExperience,
          skillsText: (initialExperience.skills || []).join(', '),
          tagsText: (initialExperience.tags || []).join(', '),
        });
      } else {
        setMode('extract');
        setRawPaste('');
        setExtractNotes([]);
        setFromAiExtract(false);
        setForm(EMPTY_FORM);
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
        ...EMPTY_FORM,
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
      setFromAiExtract(true);
      setMode('manual');
      notify('Draft structured from your notes. Review and edit before saving.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not extract experience.', 'error');
    } finally {
      setExtracting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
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

    const baseRecord: Omit<Experience, 'completeness'> = {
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
      isSample: initialExperience?.isSample ?? false,
      aiAnalysis: initialExperience?.aiAnalysis ?? null,
      followUpQuestions: initialExperience?.followUpQuestions,
      createdAt: initialExperience?.createdAt || now,
      updatedAt: now,
    };

    const record: Experience = {
      ...baseRecord,
      completeness: calculateCompleteness(baseRecord),
    };
    onSave(record, isEditing);
  };

  const fieldCls =
    'w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-sm text-[#F1F4F9] placeholder-[#5A6577] outline-none transition-colors';
  const labelCls = 'block text-xs font-medium text-[#929BAA] mb-1.5';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-3 sm:p-6">
      <div className="w-full max-w-3xl max-h-[92vh] bg-[#131923] border border-[#222A36] rounded-lg flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#222A36] bg-[#0E1219]">
          <div>
            <h2 className="text-base font-semibold text-[#F1F4F9]">
              {isEditing ? 'Edit Experience' : 'Add Experience to My Archive'}
            </h2>
            <p className="text-xs text-[#929BAA] mt-0.5">
              Only a title is required. You can add partial notes now and refine details later in Story Intelligence.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#929BAA] hover:text-[#F1F4F9] rounded-md hover:bg-[#1A2230] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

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

        <div className="flex-1 overflow-y-auto p-6">
          {mode === 'extract' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-md bg-[#0E1219] border border-[#222A36]">
                <div className="flex items-start gap-2.5">
                  <Wand2 className="w-4 h-4 text-[#438DFF] mt-0.5 shrink-0" />
                  <div className="text-xs text-[#929BAA] leading-relaxed">
                    <span className="text-[#F1F4F9] font-medium">How AI Extraction works: </span>
                    Paste rough notes, resume bullets, or a voice-memo transcript. Anecdote organizes only what you explicitly wrote into structured fields and leaves missing details blank—it never invents dates, numbers, or results. You will review the draft before saving.
                  </div>
                </div>
              </div>
              <div>
                <label className={labelCls}>Your Raw Notes or Description</label>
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
                  {extracting ? 'Extracting Structure...' : 'Extract Draft with AI'}
                </button>
              </div>
            </div>
          ) : (
            <form id="exp-form" onSubmit={handleSubmit} className="space-y-6">
              {fromAiExtract && (
                <div className="p-3.5 rounded-md bg-[#438DFF]/10 border border-[#438DFF]/30 text-xs text-[#F1F4F9] space-y-1.5">
                  <div className="font-medium text-[#438DFF] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI-Extracted Draft — Please Review & Confirm
                  </div>
                  <p className="text-[#929BAA]">
                    Fields below were organized from your notes. Verify accuracy and fill in any blank fields before saving to My Archive.
                  </p>
                </div>
              )}

              {extractNotes.length > 0 && (
                <div className="p-3.5 rounded-md bg-[#D99B26]/10 border border-[#D99B26]/30 text-xs text-[#F1F4F9]">
                  <div className="font-medium text-[#D99B26] mb-1">Details not found in your notes (left blank):</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[#929BAA]">
                    {extractNotes.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                </div>
              )}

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

              <div className="pt-4 border-t border-[#222A36]">
                <h3 className="text-xs uppercase tracking-wider text-[#929BAA] font-semibold mb-3">3. Skills & Metadata</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Skills Demonstrated (comma-separated)</label>
                    <input
                      type="text"
                      value={form.skillsText}
                      onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                      placeholder="TypeScript, Technical Writing, SQL"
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
              {isEditing ? 'Save Changes' : 'Save to My Archive'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
