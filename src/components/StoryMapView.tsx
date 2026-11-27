import React, { useState, useMemo } from 'react';
import { Sparkles, Check, X, Loader2, ShieldCheck, Network, Plus } from 'lucide-react';
import type { Competency, Experience, ToastMessage } from '../types';
import { aiService } from '../services/ai';
import { OriginBadge, SampleBadge } from './SharedUI';

interface StoryMapViewProps {
  experiences: Experience[];
  competencies: Competency[];
  onUpdateCompetencies: (next: Competency[], activityLabel?: string) => void;
  onOpenExperience: (id: string) => void;
  onAddExperience: () => void;
  notify: (message: string, type?: ToastMessage['type']) => void;
}

export function StoryMapView({
  experiences,
  competencies,
  onUpdateCompetencies,
  onOpenExperience,
  onAddExperience,
  notify,
}: StoryMapViewProps) {
  const [selectedCompId, setSelectedCompId] = useState(competencies[0]?.id || '');
  const [scanning, setScanning] = useState(false);
  const [manualExpId, setManualExpId] = useState('');

  const selectedComp = useMemo(
    () => competencies.find((c) => c.id === selectedCompId) || competencies[0],
    [competencies, selectedCompId]
  );

  const insights = useMemo(() => {
    const expUsage: Record<string, number> = {};
    experiences.forEach((e) => {
      expUsage[e.id] = 0;
    });
    competencies.forEach((c) => {
      c.links.forEach((l) => {
        if (expUsage[l.experienceId] !== undefined) expUsage[l.experienceId]++;
      });
    });

    const sortedByUse = [...experiences].sort((a, b) => (expUsage[b.id] || 0) - (expUsage[a.id] || 0));
    const limitedComps = competencies.filter((c) => c.links.filter((l) => l.status === 'confirmed').length === 0);
    const unusedExps = experiences.filter((e) => (expUsage[e.id] || 0) <= 1);

    return {
      expUsage,
      strongest: sortedByUse.slice(0, 2),
      limitedComps,
      unusedExps,
    };
  }, [experiences, competencies]);

  const handleScanArchive = async () => {
    if (experiences.length === 0) return;
    setScanning(true);
    try {
      const suggestions = await aiService.analyzeCompetencies(experiences, competencies);
      let addedCount = 0;
      const next: Competency[] = competencies.map((comp) => {
        const matching = suggestions.filter((s) => s.competencyId === comp.id);
        if (matching.length === 0) return comp;
        const newLinks = [...comp.links];
        for (const m of matching) {
          const exists = newLinks.some((l) => l.experienceId === m.experienceId);
          const validExp = experiences.some((e) => e.id === m.experienceId);
          if (!exists && validExp) {
            newLinks.push({
              experienceId: m.experienceId,
              status: 'suggested',
              rationale: `AI Suggestion: ${m.rationale}`,
            });
            addedCount++;
          }
        }
        return { ...comp, links: newLinks };
      });
      onUpdateCompetencies(next, `Scanned archive and proposed ${addedCount} competency suggestions`);
      notify(
        addedCount > 0
          ? `Added ${addedCount} AI-suggested competency links for your review.`
          : 'No new competency links found beyond what is already mapped.',
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Competency scan failed.', 'error');
    } finally {
      setScanning(false);
    }
  };

  const handleConfirmLink = (compId: string, expId: string) => {
    const next: Competency[] = competencies.map((c) =>
      c.id === compId
        ? {
            ...c,
            links: c.links.map((l) => (l.experienceId === expId ? { ...l, status: 'confirmed' as const } : l)),
          }
        : c
    );
    const compName = competencies.find((c) => c.id === compId)?.name;
    onUpdateCompetencies(next, `Confirmed ${compName} competency link`);
    notify(`Confirmed ${compName} competency.`, 'success');
  };

  const handleDismissLink = (compId: string, expId: string) => {
    const next: Competency[] = competencies.map((c) =>
      c.id === compId ? { ...c, links: c.links.filter((l) => l.experienceId !== expId) } : c
    );
    onUpdateCompetencies(next);
    notify('Removed competency link.', 'success');
  };

  const handleManualLink = () => {
    if (!manualExpId || !selectedComp) return;
    if (selectedComp.links.some((l) => l.experienceId === manualExpId)) {
      notify('This experience is already linked.', 'warning');
      return;
    }
    const next: Competency[] = competencies.map((c) =>
      c.id === selectedComp.id
        ? {
            ...c,
            links: [
              ...c.links,
              { experienceId: manualExpId, status: 'confirmed' as const, rationale: 'Manually confirmed by you.' },
            ],
          }
        : c
    );
    onUpdateCompetencies(next, `Linked experience to ${selectedComp.name}`);
    setManualExpId('');
    notify(`Linked experience to ${selectedComp.name}.`, 'success');
  };

  if (experiences.length === 0) {
    return (
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-12 text-center space-y-3">
        <Network className="w-8 h-8 text-[#438DFF] mx-auto" />
        <h2 className="text-base font-semibold text-[#F1F4F9]">Your Story Map Is Ready for Stories</h2>
        <p className="text-xs text-[#929BAA] max-w-md mx-auto">
          Once you add experiences to My Archive, Story Map lets you connect them to 15 core behavioral competencies and spot gaps in your evidence.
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

  const linkedRecords = (selectedComp?.links || [])
    .map((link) => ({
      ...link,
      experience: experiences.find((e) => e.id === link.experienceId),
    }))
    .filter((item): item is typeof item & { experience: Experience } => Boolean(item.experience));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#222A36]">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Story Map</p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Competency Architecture</h1>
          <p className="text-sm text-[#929BAA] mt-1">
            Visualize which stories prove each competency and spot under-evidenced skills.
          </p>
        </div>
        <button
          type="button"
          onClick={handleScanArchive}
          disabled={scanning || experiences.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-50 text-white rounded-md transition-colors shrink-0"
        >
          {scanning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          {scanning ? 'Scanning Archive...' : 'Scan Archive for AI Suggestions'}
        </button>
      </div>

      {/* Explicit Competency Confirmation Policy Notice */}
      <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36] flex items-start gap-2.5 text-xs text-[#929BAA]">
        <ShieldCheck className="w-4 h-4 text-[#2E9E6B] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#F1F4F9]">You control every competency link:</strong> AI-suggested matches are marked{' '}
          <span className="text-[#D99B26] font-medium">AI Suggestion · Needs Review</span> and never become confirmed competencies until you inspect the rationale and click <strong className="text-[#2E9E6B]">Confirm</strong>.
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#929BAA]">Strongest Anchor Story</div>
          <div className="text-xs font-semibold text-[#F1F4F9] mt-1.5 truncate">
            {insights.strongest[0]?.title || 'None yet'}
          </div>
          <div className="text-[11px] text-[#438DFF] mt-0.5 tabular-nums">
            {insights.expUsage[insights.strongest[0]?.id] || 0} competencies linked
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#929BAA]">Limited Evidence</div>
          <div className="text-xs font-semibold text-[#F1F4F9] mt-1.5 tabular-nums">
            {insights.limitedComps.length} competencies
          </div>
          <div className="text-[11px] text-[#D99B26] mt-0.5 truncate">
            {insights.limitedComps.slice(0, 2).map((c) => c.name).join(', ') || 'Full coverage'}
          </div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#929BAA]">Frequently Reused</div>
          <div className="text-xs font-semibold text-[#F1F4F9] mt-1.5 truncate">
            {insights.strongest[1]?.title || insights.strongest[0]?.title || '—'}
          </div>
          <div className="text-[11px] text-[#929BAA] mt-0.5">Consider rotating examples</div>
        </div>

        <div className="bg-[#131923] border border-[#222A36] rounded-lg p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#929BAA]">Diversification Opportunity</div>
          <div className="text-xs font-semibold text-[#F1F4F9] mt-1.5 truncate">
            {insights.unusedExps[0]?.title || 'Well balanced'}
          </div>
          <div className="text-[11px] text-[#2E9E6B] mt-0.5">
            {insights.unusedExps.length} underutilized {insights.unusedExps.length === 1 ? 'story' : 'stories'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {competencies.map((comp) => {
            const confirmed = comp.links.filter((l) => l.status === 'confirmed').length;
            const suggested = comp.links.filter((l) => l.status === 'suggested').length;
            const isSelected = selectedComp?.id === comp.id;

            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => setSelectedCompId(comp.id)}
                className={`p-3.5 rounded-lg border text-left transition-all ${
                  isSelected
                    ? 'bg-[#438DFF]/12 border-[#438DFF] shadow-sm'
                    : 'bg-[#131923] border-[#222A36] hover:border-[#364459]'
                }`}
              >
                <div className="text-[10px] uppercase tracking-wider text-[#929BAA]">{comp.category}</div>
                <div className="text-xs font-semibold text-[#F1F4F9] mt-1">{comp.name}</div>
                <div className="flex items-center gap-2 mt-3 text-[11px] tabular-nums">
                  <span className={confirmed > 0 ? 'text-[#2E9E6B] font-medium' : 'text-[#5A6577]'}>
                    {confirmed} confirmed
                  </span>
                  {suggested > 0 && <span className="text-[#D99B26]">+{suggested} AI</span>}
                </div>
                <div className="mt-2 h-1 w-full bg-[#0E1219] rounded-full overflow-hidden flex">
                  <div style={{ width: `${Math.min(100, confirmed * 33)}%` }} className="h-full bg-[#2E9E6B]" />
                  <div style={{ width: `${Math.min(100, suggested * 33)}%` }} className="h-full bg-[#D99B26]/80" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-5 bg-[#131923] border border-[#222A36] rounded-lg p-5 flex flex-col justify-between space-y-5">
          {selectedComp && (
            <>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#438DFF] font-medium">
                  {selectedComp.category}
                </div>
                <h2 className="text-lg font-semibold text-[#F1F4F9] mt-0.5">{selectedComp.name}</h2>
                <p className="text-xs text-[#929BAA] mt-1 leading-relaxed">{selectedComp.description}</p>

                <div className="mt-4 bg-[#0E1219] border border-[#222A36] rounded-md p-3">
                  <svg viewBox="0 0 360 130" className="w-full h-32">
                    <rect x="115" y="10" width="130" height="30" rx="5" fill="#131923" stroke="#438DFF" strokeWidth="1.2" />
                    <text x="180" y="29" textAnchor="middle" fill="#F1F4F9" fontSize="10" fontWeight="600">
                      {selectedComp.name}
                    </text>

                    {linkedRecords.length === 0 ? (
                      <text x="180" y="88" textAnchor="middle" fill="#5A6577" fontSize="10">
                        No linked experiences yet
                      </text>
                    ) : (
                      linkedRecords.slice(0, 4).map((item, idx, arr) => {
                        const spacing = 340 / arr.length;
                        const cx = 10 + spacing * idx + spacing / 2;
                        const isConfirmed = item.status === 'confirmed';
                        return (
                          <g key={item.experienceId}>
                            <line
                              x1="180"
                              y1="40"
                              x2={cx}
                              y2="84"
                              stroke={isConfirmed ? '#2E9E6B' : '#D99B26'}
                              strokeWidth="1.2"
                              strokeDasharray={isConfirmed ? undefined : '4 3'}
                            />
                            <rect
                              x={cx - 38}
                              y="84"
                              width="76"
                              height="32"
                              rx="4"
                              fill="#131923"
                              stroke={isConfirmed ? '#2E9E6B' : '#D99B26'}
                              strokeWidth="1"
                            />
                            <text x={cx} y="103" textAnchor="middle" fill="#F1F4F9" fontSize="8.5">
                              {item.experience.title.slice(0, 12)}…
                            </text>
                          </g>
                        );
                      })
                    )}
                  </svg>
                </div>

                <div className="mt-4 space-y-2.5">
                  {linkedRecords.length === 0 ? (
                    <div className="p-4 rounded-md bg-[#0E1219] border border-[#222A36] text-xs text-[#929BAA] text-center">
                      No experiences mapped to {selectedComp.name} yet. Link one below or run an AI scan.
                    </div>
                  ) : (
                    linkedRecords.map((item) => (
                      <div key={item.experienceId} className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onOpenExperience(item.experience.id)}
                              className="text-xs font-semibold text-[#F1F4F9] hover:text-[#438DFF] text-left"
                            >
                              {item.experience.title}
                            </button>
                            {item.experience.isSample && (
                              <div className="mt-1">
                                <SampleBadge />
                              </div>
                            )}
                          </div>
                          {item.status === 'confirmed' ? (
                            <OriginBadge kind="confirmed" />
                          ) : (
                            <OriginBadge kind="ai-suggested" />
                          )}
                        </div>
                        {item.rationale && (
                          <p className="text-[11px] text-[#929BAA] mt-1.5 leading-relaxed">{item.rationale}</p>
                        )}
                        <div className="flex items-center gap-2 mt-2.5">
                          {item.status === 'suggested' && (
                            <button
                              type="button"
                              onClick={() => handleConfirmLink(selectedComp.id, item.experienceId)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#2E9E6B]/20 hover:bg-[#2E9E6B]/30 text-[#2E9E6B] rounded"
                            >
                              <Check className="w-3 h-3" /> Confirm
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDismissLink(selectedComp.id, item.experienceId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] text-[#929BAA] hover:text-red-400 bg-[#131923] border border-[#222A36] rounded"
                          >
                            <X className="w-3 h-3" /> {item.status === 'suggested' ? 'Dismiss' : 'Unlink'}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[#222A36]">
                <label className="block text-[11px] font-medium text-[#929BAA] mb-1.5">
                  Manually Link Experience to {selectedComp.name}
                </label>
                <div className="flex gap-2">
                  <select
                    value={manualExpId}
                    onChange={(e) => setManualExpId(e.target.value)}
                    className="flex-1 bg-[#0E1219] border border-[#222A36] rounded-md px-2.5 py-2 text-xs text-[#F1F4F9] outline-none"
                  >
                    <option value="">Select an experience...</option>
                    {experiences
                      .filter((e) => !selectedComp.links.some((l) => l.experienceId === e.id))
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.isSample ? `[Sample] ${e.title}` : e.title}
                        </option>
                      ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleManualLink}
                    disabled={!manualExpId}
                    className="px-3 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] disabled:opacity-40 text-white rounded-md"
                  >
                    Link
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
