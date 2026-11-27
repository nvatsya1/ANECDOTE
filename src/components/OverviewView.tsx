import React, { useMemo } from 'react';
import {
  Archive,
  Network,
  Target,
  AlertCircle,
  Plus,
  Mic,
  ArrowRight,
  Lightbulb,
  ChevronRight,
  History,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  ActivityItem,
  Competency,
  Experience,
  InterviewAnswer,
  NavDestination,
  PracticeSession,
  UserProfile,
} from '../types';
import { DESTINATION_GUIDES } from '../data/constants';
import { CompletenessBadge, SampleBadge, formatRelativeDate } from './SharedUI';

interface OverviewViewProps {
  profile: UserProfile;
  experiences: Experience[];
  competencies: Competency[];
  interviewAnswers: InterviewAnswer[];
  practiceSessions: PracticeSession[];
  activities: ActivityItem[];
  onNavigate: (dest: NavDestination) => void;
  onQuickCapture: () => void;
  onOpenExperience: (id: string) => void;
  onAnalyzeExperience: (id: string) => void;
  onOpenGuide: () => void;
  onDismissWelcome: () => void;
}

export function OverviewView({
  profile,
  experiences,
  competencies,
  interviewAnswers,
  practiceSessions,
  activities,
  onNavigate,
  onQuickCapture,
  onOpenExperience,
  onAnalyzeExperience,
  onOpenGuide,
  onDismissWelcome,
}: OverviewViewProps) {
  const totalExperiences = experiences.length;
  const personalExperiences = useMemo(() => experiences.filter((e) => !e.isSample), [experiences]);
  const sampleExperiences = useMemo(() => experiences.filter((e) => e.isSample), [experiences]);
  const showWelcomeCard = personalExperiences.length === 0 && !profile.welcomeDismissed;

  const competencyStats = useMemo(() => {
    let confirmedCount = 0;
    let suggestedCount = 0;
    const coverage = competencies.map((c) => {
      const confirmed = c.links.filter((l) => l.status === 'confirmed').length;
      const suggested = c.links.filter((l) => l.status === 'suggested').length;
      if (confirmed > 0) confirmedCount++;
      else if (suggested > 0) suggestedCount++;
      return { ...c, confirmed, suggested, total: confirmed + suggested };
    });
    return {
      confirmedCount,
      suggestedCount,
      identifiedTotal: confirmedCount + suggestedCount,
      coverage: coverage.sort((a, b) => b.confirmed - a.confirmed || b.suggested - a.suggested),
    };
  }, [competencies]);

  const questionsPracticed = useMemo(() => {
    const practicedInSessions = practiceSessions.reduce(
      (acc, s) => acc + (s.answers?.filter((a) => a.answer?.trim()).length || 0),
      0
    );
    return practicedInSessions + interviewAnswers.length;
  }, [practiceSessions, interviewAnswers]);

  const needsDetailStories = useMemo(
    () => experiences.filter((e) => (e.completeness?.score || 0) < 75),
    [experiences]
  );

  const underEvidencedComps = useMemo(
    () => competencyStats.coverage.filter((c) => c.confirmed === 0).slice(0, 4),
    [competencyStats]
  );

  const recentExperiences = useMemo(() => {
    return [...experiences]
      .sort((a, b) => {
        if (a.isSample !== b.isSample) return a.isSample ? 1 : -1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      })
      .slice(0, 4);
  }, [experiences]);

  const maxBar = Math.max(3, ...competencyStats.coverage.map((c) => c.total));

  return (
    <div className="space-y-8">
      {/* Top Editorial Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#222A36]">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Overview</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F1F4F9]">
            {profile.name ? `Welcome back, ${profile.name}.` : 'Welcome to Anecdote.'}
          </h1>
          <p className="text-sm text-[#929BAA] mt-1.5 max-w-2xl">
            Organize real work, project, and leadership experiences into grounded behavioral interview stories—always keeping your facts separate from AI suggestions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#929BAA] hover:text-[#F1F4F9] border border-[#222A36] rounded-md transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Workspace Guide
          </button>
          <button
            type="button"
            onClick={onQuickCapture}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            {personalExperiences.length === 0 ? 'Add Your First Experience' : 'Add Experience'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#131923] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md transition-colors"
          >
            <Mic className="w-3.5 h-3.5 text-[#438DFF]" />
            Interview Studio
          </button>
        </div>
      </div>

      {/* First-Time / No-Personal-Experiences Welcome Card */}
      {showWelcomeCard && (
        <div className="bg-[#131923] border border-[#438DFF]/40 rounded-lg p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#438DFF]">
                <Sparkles className="w-3.5 h-3.5" />
                Getting Started
              </div>
              <h2 className="text-lg font-semibold text-[#F1F4F9] mt-1">
                Start by adding one real experience to My Archive
              </h2>
              <p className="text-xs text-[#929BAA] mt-1.5 max-w-2xl leading-relaxed">
                Paste rough notes or fill in a quick form. Preloaded records below are marked{' '}
                <span className="text-[#D99B26] font-medium">Sample Data</span> so you can explore without mixing them up with your own stories.
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissWelcome}
              className="p-1.5 text-[#929BAA] hover:text-[#F1F4F9] rounded-md hover:bg-[#1A2230]"
              title="Dismiss welcome guide"
              aria-label="Dismiss welcome guide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {DESTINATION_GUIDES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onNavigate(d.id)}
                className="p-3 rounded-md bg-[#0E1219] border border-[#222A36] hover:border-[#438DFF]/50 text-left transition-colors"
              >
                <div className="text-xs font-semibold text-[#F1F4F9]">{d.name}</div>
                <p className="text-[11px] text-[#929BAA] mt-1 leading-relaxed">{d.summary}</p>
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#222A36]">
            <div className="flex items-start gap-2 text-[11px] text-[#929BAA]">
              <ShieldCheck className="w-4 h-4 text-[#2E9E6B] shrink-0 mt-0.5" />
              <span>
                AI extraction and Story Intelligence never invent metrics or achievements, and AI-suggested competencies always require your confirmation.
              </span>
            </div>
            <button
              type="button"
              onClick={onQuickCapture}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Add First Experience
            </button>
          </div>
        </div>
      )}

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-[#929BAA]">
            <span>Experiences Saved</span>
            <Archive className="w-4 h-4 text-[#438DFF]" />
          </div>
          <div className="text-2xl font-semibold text-[#F1F4F9] mt-2.5 tabular-nums">{totalExperiences}</div>
          <div className="text-[11px] text-[#929BAA] mt-1">
            <span className="text-[#F1F4F9]">{personalExperiences.length} yours</span> ·{' '}
            <span className="text-[#D99B26]">{sampleExperiences.length} sample data</span>
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-[#929BAA]">
            <span>Competencies Mapped</span>
            <Network className="w-4 h-4 text-[#2E9E6B]" />
          </div>
          <div className="text-2xl font-semibold text-[#F1F4F9] mt-2.5 tabular-nums">
            {competencyStats.identifiedTotal}
            <span className="text-sm font-normal text-[#929BAA]"> / {competencies.length}</span>
          </div>
          <div className="text-[11px] text-[#929BAA] mt-1">
            {competencyStats.confirmedCount} confirmed · {competencyStats.suggestedCount} awaiting your review
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-[#929BAA]">
            <span>Answers & Practice</span>
            <Target className="w-4 h-4 text-[#438DFF]" />
          </div>
          <div className="text-2xl font-semibold text-[#F1F4F9] mt-2.5 tabular-nums">{questionsPracticed}</div>
          <div className="text-[11px] text-[#929BAA] mt-1">
            {interviewAnswers.length} studio answers · {practiceSessions.length} practice sessions
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
          <div className="flex items-center justify-between text-xs text-[#929BAA]">
            <span>Stories Needing Detail</span>
            <AlertCircle className="w-4 h-4 text-[#D99B26]" />
          </div>
          <div className="text-2xl font-semibold text-[#F1F4F9] mt-2.5 tabular-nums">{needsDetailStories.length}</div>
          <div className="text-[11px] text-[#929BAA] mt-1">
            {needsDetailStories.length === 0
              ? 'All stories well-documented'
              : 'Missing decisions, results, or lessons'}
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#131923] border border-[#222A36] rounded-lg p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-[#F1F4F9]">Competency Coverage</h2>
              <p className="text-xs text-[#929BAA] mt-0.5">
                Confirmed evidence vs. AI-suggested matches awaiting your confirmation in Story Map.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="text-xs text-[#438DFF] hover:underline flex items-center gap-1"
            >
              Open Story Map <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3">
            {competencyStats.coverage.slice(0, 8).map((comp) => (
              <div key={comp.id} className="grid grid-cols-12 items-center gap-3">
                <div className="col-span-4 sm:col-span-3 text-xs text-[#F1F4F9] truncate">{comp.name}</div>
                <div className="col-span-6 sm:col-span-7 h-2 bg-[#0E1219] rounded-full overflow-hidden flex border border-[#222A36]">
                  {comp.confirmed > 0 && (
                    <div
                      style={{ width: `${(comp.confirmed / maxBar) * 100}%` }}
                      className="h-full bg-[#438DFF]"
                      title={`${comp.confirmed} confirmed`}
                    />
                  )}
                  {comp.suggested > 0 && (
                    <div
                      style={{ width: `${(comp.suggested / maxBar) * 100}%` }}
                      className="h-full bg-[#D99B26]/70"
                      title={`${comp.suggested} AI suggested`}
                    />
                  )}
                </div>
                <div className="col-span-2 text-right text-[11px] text-[#929BAA] tabular-nums">
                  {comp.confirmed}c · {comp.suggested}s
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-5 mt-5 pt-4 border-t border-[#222A36] text-[11px] text-[#929BAA]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#438DFF]" /> Confirmed Evidence
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#D99B26]/70" /> AI Suggested (Requires Your Confirmation)
            </span>
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-4 h-4 text-[#D99B26]" />
              <h2 className="text-sm font-semibold text-[#F1F4F9]">Suggested Next Actions</h2>
            </div>

            <div className="space-y-3">
              {personalExperiences.length === 0 && (
                <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#438DFF]/30">
                  <div className="text-xs font-medium text-[#F1F4F9]">Add Your Own Experience</div>
                  <p className="text-[11px] text-[#929BAA] mt-1 leading-relaxed">
                    Capture a job, project, or leadership story to begin building your personal library.
                  </p>
                  <button
                    type="button"
                    onClick={onQuickCapture}
                    className="mt-2 text-[11px] font-medium text-[#438DFF] hover:underline inline-flex items-center gap-1"
                  >
                    + Add Experience <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}

              {needsDetailStories.slice(0, 2).map((story) => (
                <div key={story.id} className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-[#F1F4F9] line-clamp-1">{story.title}</span>
                    <span className="text-[11px] text-[#D99B26] tabular-nums shrink-0">{story.completeness.score}%</span>
                  </div>
                  <p className="text-[11px] text-[#929BAA] mt-1 leading-relaxed">
                    Missing: {story.completeness.missingFields.slice(0, 3).join(', ')}.
                  </p>
                  <button
                    type="button"
                    onClick={() => onAnalyzeExperience(story.id)}
                    className="mt-2 text-[11px] font-medium text-[#438DFF] hover:underline inline-flex items-center gap-1"
                  >
                    Enrich in Story Intelligence <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {underEvidencedComps.length > 0 && (
                <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
                  <div className="text-xs font-medium text-[#F1F4F9]">Unconfirmed Competencies</div>
                  <p className="text-[11px] text-[#929BAA] mt-1 leading-relaxed">
                    No confirmed stories yet for{' '}
                    <span className="text-[#F1F4F9]">
                      {underEvidencedComps.map((c) => c.name).join(', ')}
                    </span>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('map')}
                    className="mt-2 text-[11px] font-medium text-[#438DFF] hover:underline inline-flex items-center gap-1"
                  >
                    Review Story Map <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}

              {practiceSessions.length === 0 && (
                <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
                  <div className="text-xs font-medium text-[#F1F4F9]">Run a Practice Session</div>
                  <p className="text-[11px] text-[#929BAA] mt-1 leading-relaxed">
                    Test your delivery on behavioral prompts and get 7-dimension qualitative feedback.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('practice')}
                    className="mt-2 text-[11px] font-medium text-[#438DFF] hover:underline inline-flex items-center gap-1"
                  >
                    Enter Practice Room <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#131923] border border-[#222A36] rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#F1F4F9]">Recently Updated Experiences</h2>
            <button
              type="button"
              onClick={() => onNavigate('archive')}
              className="text-xs text-[#438DFF] hover:underline flex items-center gap-1"
            >
              View Archive <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {recentExperiences.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#929BAA] space-y-3">
              <p>Your archive is empty. Add your first real experience to get started.</p>
              <button
                type="button"
                onClick={onQuickCapture}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#438DFF] text-white rounded-md"
              >
                <Plus className="w-3.5 h-3.5" /> Add Experience
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#222A36]">
              {recentExperiences.map((exp) => (
                <div
                  key={exp.id}
                  onClick={() => onOpenExperience(exp.id)}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-[#F1F4F9] group-hover:text-[#438DFF] transition-colors truncate">
                        {exp.title}
                      </span>
                      {exp.isSample && <SampleBadge />}
                    </div>
                    <div className="text-xs text-[#929BAA] mt-0.5">
                      {[exp.role, exp.organization, exp.category].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <CompletenessBadge completeness={exp.completeness} />
                    <ChevronRight className="w-4 h-4 text-[#5A6577] group-hover:text-[#F1F4F9] transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-4 h-4 text-[#929BAA]" />
            <h2 className="text-sm font-semibold text-[#F1F4F9]">Recent Activity</h2>
          </div>
          {activities.length === 0 ? (
            <p className="text-xs text-[#929BAA]">Your recent actions—saving stories, confirming competencies, and drafting answers—will appear here.</p>
          ) : (
            <div className="space-y-3.5">
              {activities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#438DFF] mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-[#F1F4F9] leading-snug">{act.label}</p>
                    <p className="text-[11px] text-[#929BAA] mt-0.5">{formatRelativeDate(act.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
