import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Archive,
  Sparkles,
  Mic,
  Network,
  Target,
  Settings,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type {
  ActivityItem,
  AppState,
  Competency,
  Experience,
  InterviewAnswer,
  NavDestination,
  PracticeSession,
  ToastMessage,
} from './types';
import { storageService } from './services/storage';
import { AnecdoteLogo, WorkspaceGuideModal } from './components/SharedUI';
import { ExperienceModal } from './components/ExperienceModal';
import { OnboardingModal } from './components/OnboardingModal';
import { OverviewView } from './components/OverviewView';
import { ArchiveView } from './components/ArchiveView';
import { StoryIntelligenceView } from './components/StoryIntelligenceView';
import { InterviewStudioView } from './components/InterviewStudioView';
import { StoryMapView } from './components/StoryMapView';
import { PracticeRoomView } from './components/PracticeRoomView';
import { SettingsView } from './components/SettingsView';

const NAV_ITEMS: Array<{
  id: Exclude<NavDestination, 'settings'>;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'archive', label: 'My Archive', icon: Archive },
  { id: 'intelligence', label: 'Story Intelligence', icon: Sparkles },
  { id: 'studio', label: 'Interview Studio', icon: Mic },
  { id: 'map', label: 'Story Map', icon: Network },
  { id: 'practice', label: 'Practice Room', icon: Target },
];

export default function App() {
  const [data, setData] = useState<AppState>(() => storageService.loadAll());
  const [activeNav, setActiveNav] = useState<NavDestination>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [archiveSelectedId, setArchiveSelectedId] = useState<string | null>(null);
  const [intelligenceExpId, setIntelligenceExpId] = useState<string | null>(null);
  const [studioExpId, setStudioExpId] = useState<string | null>(null);

  const [expModalOpen, setExpModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<Experience | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(!data.profile?.onboardingCompleted);
  const [guideOpen, setGuideOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    storageService.saveAll(data);
  }, [data]);

  const notify = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const pushActivity = useCallback((label: string, type: ActivityItem['type'] = 'experience'): ActivityItem => {
    return {
      id: `act-${Date.now()}-${Math.random()}`,
      type,
      label,
      timestamp: new Date().toISOString(),
    };
  }, []);

  const handleSaveExperience = (record: Experience, isEditing: boolean) => {
    setData((prev) => {
      const experiences = isEditing
        ? prev.experiences.map((e) => (e.id === record.id ? record : e))
        : [record, ...prev.experiences];
      const act = pushActivity(
        isEditing ? `Updated "${record.title}"` : `Added "${record.title}" to My Archive`
      );
      return {
        ...prev,
        experiences,
        activities: [act, ...prev.activities].slice(0, 20),
      };
    });
    setExpModalOpen(false);
    setEditingExp(null);
    notify(isEditing ? 'Experience updated.' : 'Experience saved to My Archive.', 'success');
  };

  const handleUpdateExperienceInline = (updatedRecord: Experience, activityLabel?: string) => {
    setData((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) => (e.id === updatedRecord.id ? updatedRecord : e)),
      activities: activityLabel
        ? [pushActivity(activityLabel), ...prev.activities].slice(0, 20)
        : prev.activities,
    }));
  };

  const handleDeleteExperience = (id: string) => {
    const target = data.experiences.find((e) => e.id === id);
    setData((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((e) => e.id !== id),
      competencies: prev.competencies.map((c) => ({
        ...c,
        links: c.links.filter((l) => l.experienceId !== id),
      })),
      activities: target
        ? [pushActivity(`Deleted "${target.title}"`), ...prev.activities].slice(0, 20)
        : prev.activities,
    }));
    notify('Experience deleted from My Archive.', 'success');
  };

  const handleSaveAnswer = (record: InterviewAnswer, isUpdating: boolean) => {
    setData((prev) => {
      const interviewAnswers = isUpdating
        ? prev.interviewAnswers.map((a) => (a.id === record.id ? record : a))
        : [record, ...prev.interviewAnswers];
      const expTitle = prev.experiences.find((e) => e.id === record.experienceId)?.title || 'story';
      return {
        ...prev,
        interviewAnswers,
        activities: [
          pushActivity(`Saved ${record.answerFormat} answer for "${expTitle}"`, 'answer'),
          ...prev.activities,
        ].slice(0, 20),
      };
    });
  };

  const handleDeleteAnswer = (id: string) => {
    setData((prev) => ({
      ...prev,
      interviewAnswers: prev.interviewAnswers.filter((a) => a.id !== id),
    }));
    notify('Saved answer removed.', 'success');
  };

  const handleUpdateCompetencies = (nextComps: Competency[], activityLabel?: string) => {
    setData((prev) => ({
      ...prev,
      competencies: nextComps,
      activities: activityLabel
        ? [pushActivity(activityLabel, 'competency'), ...prev.activities].slice(0, 20)
        : prev.activities,
    }));
  };

  const handleSavePracticeSession = (session: PracticeSession) => {
    setData((prev) => ({
      ...prev,
      practiceSessions: [session, ...prev.practiceSessions],
      activities: [
        pushActivity(`Completed ${session.questions.length}-question practice for ${session.targetRole}`, 'practice'),
        ...prev.activities,
      ].slice(0, 20),
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `anecdote-archive-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Archive exported.', 'success');
  };

  const handleNavigate = (dest: NavDestination) => {
    setActiveNav(dest);
    if (dest !== 'archive') setArchiveSelectedId(null);
    setMobileMenuOpen(false);
  };

  const openNewExperienceModal = () => {
    setEditingExp(null);
    setExpModalOpen(true);
  };

  const sampleCount = data.experiences.filter((e) => e.isSample).length;

  return (
    <div className="min-h-screen bg-[#080A0E] text-[#F1F4F9] flex flex-col lg:flex-row font-sans antialiased selection:bg-[#438DFF]/30">
      {/* Desktop Left Sidebar (240px) */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0E1219] border-r border-[#222A36] z-30">
        <div className="px-5 py-5 border-b border-[#222A36]">
          <AnecdoteLogo />
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md transition-colors ${
                  active
                    ? 'bg-[#131923] text-[#F1F4F9] border border-[#222A36]'
                    : 'text-[#929BAA] hover:text-[#F1F4F9] hover:bg-[#131923]/60 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#438DFF]' : 'text-[#929BAA]'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#222A36]">
          <button
            type="button"
            onClick={() => handleNavigate('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md transition-colors ${
              activeNav === 'settings'
                ? 'bg-[#131923] text-[#F1F4F9] border border-[#222A36]'
                : 'text-[#929BAA] hover:text-[#F1F4F9] hover:bg-[#131923]/60 border border-transparent'
            }`}
          >
            <Settings className={`w-4 h-4 ${activeNav === 'settings' ? 'text-[#438DFF]' : 'text-[#929BAA]'}`} />
            Settings
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0E1219]/95 backdrop-blur border-b border-[#222A36] px-4 py-3 flex items-center justify-between">
        <AnecdoteLogo />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 text-[#929BAA] hover:text-[#F1F4F9] rounded-md border border-[#222A36]"
          aria-label="Open navigation"
        >
          <Menu className="w-4 h-4" />
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-64 max-w-[80vw] bg-[#0E1219] border-r border-[#222A36] flex flex-col h-full z-10">
            <div className="px-5 py-4 border-b border-[#222A36] flex items-center justify-between">
              <AnecdoteLogo />
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-1 text-[#929BAA]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {[...NAV_ITEMS, { id: 'settings' as const, label: 'Settings', icon: Settings }].map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md ${
                      active ? 'bg-[#131923] text-[#F1F4F9] border border-[#222A36]' : 'text-[#929BAA]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-[#438DFF]' : 'text-[#929BAA]'}`} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <main className="flex-1 lg:pl-60 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8">
          {activeNav === 'overview' && (
            <OverviewView
              profile={data.profile}
              experiences={data.experiences}
              competencies={data.competencies}
              interviewAnswers={data.interviewAnswers}
              practiceSessions={data.practiceSessions}
              activities={data.activities}
              onNavigate={handleNavigate}
              onQuickCapture={openNewExperienceModal}
              onOpenExperience={(id) => {
                setArchiveSelectedId(id);
                setActiveNav('archive');
              }}
              onAnalyzeExperience={(id) => {
                setIntelligenceExpId(id);
                setActiveNav('intelligence');
              }}
              onOpenGuide={() => setGuideOpen(true)}
              onDismissWelcome={() =>
                setData((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, welcomeDismissed: true },
                }))
              }
            />
          )}

          {activeNav === 'archive' && (
            <ArchiveView
              experiences={data.experiences}
              selectedExperienceId={archiveSelectedId}
              onSelectExperience={setArchiveSelectedId}
              onAddExperience={openNewExperienceModal}
              onEditExperience={(exp) => {
                setEditingExp(exp);
                setExpModalOpen(true);
              }}
              onDeleteExperience={handleDeleteExperience}
              onAnalyzeInIntelligence={(id) => {
                setIntelligenceExpId(id);
                setActiveNav('intelligence');
              }}
              onUseInStudio={(id) => {
                setStudioExpId(id);
                setActiveNav('studio');
              }}
            />
          )}

          {activeNav === 'intelligence' && (
            <StoryIntelligenceView
              experiences={data.experiences}
              initialExperienceId={intelligenceExpId}
              onUpdateExperience={handleUpdateExperienceInline}
              onUseInStudio={(id) => {
                setStudioExpId(id);
                setActiveNav('studio');
              }}
              onAddExperience={openNewExperienceModal}
              notify={notify}
            />
          )}

          {activeNav === 'studio' && (
            <InterviewStudioView
              experiences={data.experiences}
              interviewAnswers={data.interviewAnswers}
              initialExperienceId={studioExpId}
              onSaveAnswer={handleSaveAnswer}
              onDeleteAnswer={handleDeleteAnswer}
              onAddExperience={openNewExperienceModal}
              notify={notify}
            />
          )}

          {activeNav === 'map' && (
            <StoryMapView
              experiences={data.experiences}
              competencies={data.competencies}
              onUpdateCompetencies={handleUpdateCompetencies}
              onOpenExperience={(id) => {
                setArchiveSelectedId(id);
                setActiveNav('archive');
              }}
              onAddExperience={openNewExperienceModal}
              notify={notify}
            />
          )}

          {activeNav === 'practice' && (
            <PracticeRoomView
              competencies={data.competencies}
              practiceSessions={data.practiceSessions}
              onSaveSession={handleSavePracticeSession}
              notify={notify}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsView
              profile={data.profile}
              sampleCount={sampleCount}
              onSaveProfile={(p) => {
                setData((prev) => ({ ...prev, profile: p }));
                notify('Profile updated.', 'success');
              }}
              onRerunOnboarding={() => setShowOnboarding(true)}
              onExportJson={handleExportJson}
              onRemoveSampleData={() => {
                const updated = storageService.removeSampleData(data);
                setData(updated);
                notify('Sample data removed. Your personal experiences were kept intact.', 'success');
              }}
              onResetDemo={() => {
                const fresh = storageService.resetDemoData(data.profile);
                setData(fresh);
                notify('Sample experiences restored.', 'success');
              }}
              onClearAll={() => {
                const cleared = storageService.clearAllData(data.profile);
                setData(cleared);
                notify('All archive data cleared.', 'success');
              }}
            />
          )}
        </div>
      </main>

      <ExperienceModal
        open={expModalOpen}
        initialExperience={editingExp}
        onClose={() => {
          setExpModalOpen(false);
          setEditingExp(null);
        }}
        onSave={handleSaveExperience}
        notify={notify}
      />

      <OnboardingModal
        open={showOnboarding}
        profile={data.profile}
        onComplete={(updatedProfile) => {
          setData((prev) => ({ ...prev, profile: updatedProfile }));
          setShowOnboarding(false);
        }}
        onCompleteAndAdd={(updatedProfile) => {
          setData((prev) => ({ ...prev, profile: updatedProfile }));
          setShowOnboarding(false);
          openNewExperienceModal();
        }}
      />

      <WorkspaceGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onNavigate={handleNavigate}
      />

      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-md border text-xs font-medium shadow-lg backdrop-blur flex items-center gap-2 ${
              t.type === 'error'
                ? 'bg-[#1E1418] border-red-500/40 text-red-200'
                : t.type === 'warning'
                ? 'bg-[#1D1912] border-[#D99B26]/40 text-[#F1F4F9]'
                : 'bg-[#131923] border-[#438DFF]/40 text-[#F1F4F9]'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#2E9E6B] shrink-0" />}
            {t.type === 'warning' && <AlertCircle className="w-4 h-4 text-[#D99B26] shrink-0" />}
            {t.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
