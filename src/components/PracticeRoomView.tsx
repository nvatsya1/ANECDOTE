import React, { useState, useEffect } from 'react';
import {
  Target,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Save,
  Loader2,
} from 'lucide-react';
import type {
  Competency,
  PracticeEvaluation,
  PracticeQuestion,
  PracticeSession,
  ToastMessage,
} from '../types';
import { aiService } from '../services/ai';
import { estimateSpeakingTime, formatRelativeDate } from './SharedUI';

interface PracticeRoomViewProps {
  competencies: Competency[];
  practiceSessions: PracticeSession[];
  onSaveSession: (session: PracticeSession) => void;
  notify: (message: string, type?: ToastMessage['type']) => void;
}

export function PracticeRoomView({
  competencies,
  practiceSessions,
  onSaveSession,
  notify,
}: PracticeRoomViewProps) {
  const [viewMode, setViewMode] = useState<'setup' | 'active' | 'history'>('setup');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [selectedThemes, setSelectedThemes] = useState<string[]>(['Problem Solving', 'Ownership', 'Collaboration']);
  const [questionCount, setQuestionCount] = useState<number>(3);
  const [generating, setGenerating] = useState(false);

  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, PracticeEvaluation>>({});
  const [evaluating, setEvaluating] = useState(false);

  const [timerRunning, setTimerRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const toggleTheme = (name: string) => {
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
      if (qs.length === 0) {
        throw new Error('Could not generate practice questions. Please try again.');
      }
      setQuestions(qs);
      setCurrentIndex(0);
      setAnswersMap({});
      setFeedbackMap({});
      setSeconds(0);
      setTimerRunning(false);
      setViewMode('active');
      notify('Practice session ready. Take your time with each response.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not generate practice questions.', 'error');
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
      notify(err instanceof Error ? err.message : 'Evaluation failed.', 'error');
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
    const session: PracticeSession = {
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

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const ratingStyle = (r: string) => {
    if (r === 'Strong') return 'text-[#2E9E6B] bg-[#2E9E6B]/10 border-[#2E9E6B]/30';
    if (r === 'Needs Work') return 'text-[#D99B26] bg-[#D99B26]/10 border-[#D99B26]/30';
    return 'text-[#438DFF] bg-[#438DFF]/10 border-[#438DFF]/30';
  };

  return (
    <div className="space-y-6">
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
            type="button"
            onClick={() => setViewMode(questions.length > 0 && viewMode === 'active' ? 'active' : 'setup')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              viewMode !== 'history' ? 'bg-[#438DFF] text-white' : 'text-[#929BAA] hover:text-[#F1F4F9]'
            }`}
          >
            Practice Session
          </button>
          <button
            type="button"
            onClick={() => setViewMode('history')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              viewMode === 'history' ? 'bg-[#438DFF] text-white' : 'text-[#929BAA] hover:text-[#F1F4F9]'
            }`}
          >
            History ({practiceSessions.length})
          </button>
        </div>
      </div>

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

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#222A36]">
            <p className="text-[11px] text-[#929BAA]">
              AI feedback is designed for structured reflection and practice, not as a prediction of actual interview outcomes.
            </p>
            <button
              type="button"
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

      {viewMode === 'active' && currentQuestion && (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-xs text-[#929BAA]">
            <span>
              Question <strong className="text-[#F1F4F9]">{currentIndex + 1}</strong> of {questions.length} ·{' '}
              <span className="text-[#438DFF]">{currentQuestion.theme}</span>
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#131923] border border-[#222A36] text-[#F1F4F9] tabular-nums"
              >
                {timerRunning ? <Pause className="w-3 h-3 text-[#D99B26]" /> : <Play className="w-3 h-3 text-[#438DFF]" />}
                {formatTimer(seconds)}
              </button>
              <button type="button" onClick={() => setViewMode('setup')} className="text-[#929BAA] hover:text-[#F1F4F9]">
                Exit
              </button>
            </div>
          </div>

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
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retry Question
                  </button>
                )}
                <button
                  type="button"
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

          {currentFeedback && (
            <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6 space-y-5">
              <div className="pb-4 border-b border-[#222A36]">
                <h3 className="text-sm font-semibold text-[#F1F4F9]">Structured Qualitative Feedback</h3>
                <p className="text-xs text-[#929BAA] mt-0.5">{currentFeedback.overallSummary}</p>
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
                    type="button"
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
                    type="button"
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

      {viewMode === 'history' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2.5">
            {practiceSessions.length === 0 ? (
              <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6 text-center space-y-3">
                <p className="text-xs text-[#929BAA]">No saved practice sessions yet.</p>
                <button
                  type="button"
                  onClick={() => setViewMode('setup')}
                  className="px-3 py-1.5 text-xs font-medium bg-[#438DFF] text-white rounded-md"
                >
                  Start a Practice Session
                </button>
              </div>
            ) : (
              practiceSessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedHistoryId(s.id)}
                  className={`w-full p-4 rounded-lg border text-left transition-colors ${
                    (selectedHistoryId || practiceSessions[0]?.id) === s.id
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
                    Complete a practice session to review your answers and qualitative feedback here.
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
