import React, { useState, useMemo } from 'react';
import {
  Archive,
  Plus,
  Search,
  Sparkles,
  Mic,
  Edit3,
  Trash2,
  Briefcase,
  Calendar,
  AlertCircle,
  Info,
} from 'lucide-react';
import type { Experience } from '../types';
import { EXPERIENCE_CATEGORIES } from '../data/constants';
import { CompletenessBadge, ConfirmModal, OriginBadge, SampleBadge } from './SharedUI';

interface ArchiveViewProps {
  experiences: Experience[];
  selectedExperienceId: string | null;
  onSelectExperience: (id: string | null) => void;
  onAddExperience: () => void;
  onEditExperience: (exp: Experience) => void;
  onDeleteExperience: (id: string) => void;
  onAnalyzeInIntelligence: (id: string) => void;
  onUseInStudio: (id: string) => void;
}

export function ArchiveView({
  experiences,
  selectedExperienceId,
  onSelectExperience,
  onAddExperience,
  onEditExperience,
  onDeleteExperience,
  onAnalyzeInIntelligence,
  onUseInStudio,
}: ArchiveViewProps) {
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'personal' | 'sample'>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [orgFilter, setOrgFilter] = useState('All');
  const [skillFilter, setSkillFilter] = useState('All');
  const [completenessFilter, setCompletenessFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'updated' | 'completeness' | 'date'>('updated');
  const [deleteTarget, setDeleteTarget] = useState<Experience | null>(null);

  const personalCount = useMemo(() => experiences.filter((e) => !e.isSample).length, [experiences]);
  const sampleCount = useMemo(() => experiences.filter((e) => e.isSample).length, [experiences]);

  const organizations = useMemo(
    () => Array.from(new Set(experiences.map((e) => e.organization).filter(Boolean))).sort(),
    [experiences]
  );

  const allSkills = useMemo(
    () => Array.from(new Set(experiences.flatMap((e) => e.skills || []))).sort(),
    [experiences]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return experiences
      .filter((e) => {
        if (sourceFilter === 'personal' && e.isSample) return false;
        if (sourceFilter === 'sample' && !e.isSample) return false;
        if (categoryFilter !== 'All' && e.category !== categoryFilter) return false;
        if (orgFilter !== 'All' && e.organization !== orgFilter) return false;
        if (skillFilter !== 'All' && !(e.skills || []).includes(skillFilter)) return false;
        if (completenessFilter !== 'All' && e.completeness?.status !== completenessFilter) return false;
        if (q) {
          const hay = [
            e.title,
            e.organization,
            e.role,
            e.category,
            e.rawDescription,
            e.situation,
            e.challenge,
            e.actions,
            e.results,
            ...(e.skills || []),
            ...(e.tags || []),
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.isSample !== b.isSample) return a.isSample ? 1 : -1;
        if (sortBy === 'completeness') return (b.completeness?.score || 0) - (a.completeness?.score || 0);
        if (sortBy === 'date') return (b.startDate || '').localeCompare(a.startDate || '');
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [experiences, search, sourceFilter, categoryFilter, orgFilter, skillFilter, completenessFilter, sortBy]);

  const activeProfile = useMemo(
    () => experiences.find((e) => e.id === selectedExperienceId) || null,
    [experiences, selectedExperienceId]
  );

  if (activeProfile) {
    const sections = [
      { label: 'Situation & Context', value: activeProfile.situation },
      { label: 'Challenge / Problem', value: activeProfile.challenge },
      { label: 'Responsibilities (Task)', value: activeProfile.task },
      { label: 'Actions Taken', value: activeProfile.actions },
      { label: 'Decisions & Trade-offs', value: activeProfile.decisions },
      { label: 'Obstacles Encountered', value: activeProfile.obstacles },
      { label: 'Results & Impact', value: activeProfile.results },
      { label: 'Lessons Learned', value: activeProfile.lessons },
    ];

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => onSelectExperience(null)}
          className="inline-flex items-center gap-1.5 text-xs text-[#929BAA] hover:text-[#F1F4F9] transition-colors"
        >
          ← Back to My Archive
        </button>

        {activeProfile.isSample && (
          <div className="p-3.5 rounded-md bg-[#D99B26]/10 border border-[#D99B26]/30 flex items-center gap-2.5 text-xs text-[#F1F4F9]">
            <Info className="w-4 h-4 text-[#D99B26] shrink-0" />
            <span>
              This is a <strong className="text-[#D99B26]">Sample Data</strong> record included for exploration. You can edit, analyze, or delete it anytime, or remove all sample data in Settings.
            </span>
          </div>
        )}

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-[#0E1219] border border-[#222A36] text-[#929BAA]">
                  {activeProfile.category}
                </span>
                {activeProfile.isSample ? <SampleBadge /> : <OriginBadge kind="user" />}
                <CompletenessBadge completeness={activeProfile.completeness} />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#F1F4F9]">{activeProfile.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#929BAA] mt-2">
                {activeProfile.role && (
                  <span className="flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5" /> {activeProfile.role}
                  </span>
                )}
                {activeProfile.organization && <span>{activeProfile.organization}</span>}
                {(activeProfile.startDate || activeProfile.endDate) && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {[activeProfile.startDate, activeProfile.endDate].filter(Boolean).join(' – ')}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onAnalyzeInIntelligence(activeProfile.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Analyze in Story Intelligence
              </button>
              <button
                type="button"
                onClick={() => onUseInStudio(activeProfile.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md transition-colors"
              >
                <Mic className="w-3.5 h-3.5 text-[#438DFF]" />
                Use in Interview Studio
              </button>
              <button
                type="button"
                onClick={() => onEditExperience(activeProfile)}
                className="p-2 text-[#929BAA] hover:text-[#F1F4F9] bg-[#0E1219] border border-[#222A36] rounded-md transition-colors"
                title="Edit experience"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(activeProfile)}
                className="p-2 text-[#929BAA] hover:text-red-400 bg-[#0E1219] border border-[#222A36] rounded-md transition-colors"
                title="Delete experience"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {activeProfile.aiSummary && (
            <div className="mt-5 p-4 rounded-md bg-[#0E1219] border border-[#222A36]">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="text-[11px] uppercase tracking-wider text-[#438DFF] font-medium">
                  Saved Summary
                </div>
                <OriginBadge kind="confirmed" />
              </div>
              <p className="text-sm text-[#F1F4F9] leading-relaxed">{activeProfile.aiSummary}</p>
            </div>
          )}

          {activeProfile.completeness?.missingFields?.length > 0 && (
            <div className="mt-4 flex items-center gap-2 text-xs text-[#D99B26]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Missing details: {activeProfile.completeness.missingFields.join(', ')}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((sec) => (
            <div key={sec.label} className="bg-[#131923] border border-[#222A36] rounded-lg p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#929BAA] mb-2">{sec.label}</div>
              {sec.value ? (
                <p className="text-sm text-[#F1F4F9] leading-relaxed whitespace-pre-wrap">{sec.value}</p>
              ) : (
                <p className="text-xs italic text-[#5A6577]">Not yet captured. Edit or use Story Intelligence to add.</p>
              )}
            </div>
          ))}
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-5 flex flex-wrap gap-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#929BAA] mb-2">Skills</div>
            <div className="flex flex-wrap gap-1.5">
              {(activeProfile.skills || []).length > 0 ? (
                activeProfile.skills.map((s) => (
                  <span key={s} className="px-2.5 py-1 text-xs rounded bg-[#0E1219] border border-[#222A36] text-[#F1F4F9]">
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#5A6577]">None listed</span>
              )}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#929BAA] mb-2">Tags</div>
            <div className="flex flex-wrap gap-1.5">
              {(activeProfile.tags || []).length > 0 ? (
                activeProfile.tags.map((t) => (
                  <span key={t} className="px-2.5 py-1 text-xs rounded bg-[#438DFF]/10 border border-[#438DFF]/25 text-[#438DFF]">
                    #{t}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#5A6577]">None listed</span>
              )}
            </div>
          </div>
        </div>

        <ConfirmModal
          open={Boolean(deleteTarget)}
          title="Delete Experience"
          message={`Are you sure you want to permanently remove "${deleteTarget?.title}" from your archive?`}
          confirmLabel="Delete Experience"
          danger
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            if (deleteTarget) onDeleteExperience(deleteTarget.id);
            setDeleteTarget(null);
            onSelectExperience(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#222A36]">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">My Archive</p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Experience Library</h1>
          <p className="text-sm text-[#929BAA] mt-1">
            The single source of truth for your jobs, projects, and leadership stories. Edits here flow across every workspace.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddExperience}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Experience
        </button>
      </div>

      {/* Clear Personal vs Sample Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#131923] border border-[#222A36] rounded-md">
          {[
            { id: 'all', label: `All (${experiences.length})` },
            { id: 'personal', label: `My Experiences (${personalCount})` },
            { id: 'sample', label: `Sample Data (${sampleCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSourceFilter(tab.id as 'all' | 'personal' | 'sample')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                sourceFilter === tab.id
                  ? 'bg-[#438DFF] text-white'
                  : 'text-[#929BAA] hover:text-[#F1F4F9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {sampleCount > 0 && (
          <p className="text-[11px] text-[#929BAA]">
            Sample records are clearly labeled <span className="text-[#D99B26] font-medium">Sample Data</span> and can be removed in Settings.
          </p>
        )}
      </div>

      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#929BAA] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by keyword, title, organization, skill, or tag..."
            className="w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md pl-9 pr-3 py-2 text-sm text-[#F1F4F9] placeholder-[#5A6577] outline-none"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-1.5 text-xs text-[#F1F4F9] outline-none"
          >
            <option value="All">All Categories</option>
            {EXPERIENCE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={orgFilter}
            onChange={(e) => setOrgFilter(e.target.value)}
            className="bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-1.5 text-xs text-[#F1F4F9] outline-none"
          >
            <option value="All">All Organizations</option>
            {organizations.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-1.5 text-xs text-[#F1F4F9] outline-none"
          >
            <option value="All">All Skills</option>
            {allSkills.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={completenessFilter}
            onChange={(e) => setCompletenessFilter(e.target.value)}
            className="bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-1.5 text-xs text-[#F1F4F9] outline-none"
          >
            <option value="All">Any Completeness</option>
            <option value="Complete">Complete (80%+)</option>
            <option value="Developing">Developing (50–79%)</option>
            <option value="Needs Detail">Needs Detail (&lt;50%)</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'updated' | 'completeness' | 'date')}
            className="bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-1.5 text-xs text-[#F1F4F9] outline-none"
          >
            <option value="updated">Sort: Recently Updated</option>
            <option value="completeness">Sort: Completeness</option>
            <option value="date">Sort: Date</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-12 text-center">
          <Archive className="w-8 h-8 text-[#5A6577] mx-auto mb-3" />
          <h3 className="text-sm font-medium text-[#F1F4F9]">
            {sourceFilter === 'personal' && personalCount === 0
              ? 'You have not added any personal experiences yet'
              : 'No matching experiences found'}
          </h3>
          <p className="text-xs text-[#929BAA] mt-1 max-w-md mx-auto">
            {sourceFilter === 'personal' && personalCount === 0
              ? 'Add your first project, internship, or leadership story using AI Quick Extract or the structured form.'
              : 'Try adjusting your search or filter criteria, or add a new experience.'}
          </p>
          <button
            type="button"
            onClick={onAddExperience}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md"
          >
            <Plus className="w-3.5 h-3.5" /> Add Experience
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((exp) => (
            <div
              key={exp.id}
              onClick={() => onSelectExperience(exp.id)}
              className="bg-[#131923] border border-[#222A36] hover:border-[#364459] rounded-lg p-5 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-[#0E1219] border border-[#222A36] text-[#929BAA]">
                      {exp.category}
                    </span>
                    {exp.isSample ? <SampleBadge /> : <OriginBadge kind="user" />}
                  </div>
                  <CompletenessBadge completeness={exp.completeness} />
                </div>

                <h3 className="text-base font-semibold text-[#F1F4F9] group-hover:text-[#438DFF] transition-colors">
                  {exp.title}
                </h3>
                <p className="text-xs text-[#929BAA] mt-1">
                  {[exp.role, exp.organization].filter(Boolean).join(' · ')}
                  {(exp.startDate || exp.endDate) &&
                    ` · ${[exp.startDate, exp.endDate].filter(Boolean).join(' – ')}`}
                </p>

                <p className="text-xs text-[#929BAA] mt-3 line-clamp-2 leading-relaxed">
                  {exp.aiSummary || exp.situation || exp.rawDescription || 'No description added yet.'}
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-[#222A36] flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5 min-w-0">
                  {(exp.skills || []).slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 text-[10px] rounded bg-[#0E1219] text-[#929BAA] border border-[#222A36]"
                    >
                      {s}
                    </span>
                  ))}
                  {(exp.skills || []).length > 3 && (
                    <span className="text-[10px] text-[#5A6577] self-center">+{exp.skills.length - 3}</span>
                  )}
                </div>
                <span className="text-[11px] text-[#438DFF] font-medium shrink-0 group-hover:translate-x-0.5 transition-transform">
                  Open →
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
