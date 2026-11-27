import React, { useState, useEffect } from 'react';
import { Save, Download, Compass, RotateCcw, Trash2, AlertTriangle } from 'lucide-react';
import type { UserProfile } from '../types';
import { INDUSTRY_OPTIONS } from '../data/constants';
import { ConfirmModal } from './SharedUI';

interface SettingsViewProps {
  profile: UserProfile;
  sampleCount: number;
  onSaveProfile: (p: UserProfile) => void;
  onRerunOnboarding: () => void;
  onExportJson: () => void;
  onRemoveSampleData: () => void;
  onResetDemo: () => void;
  onClearAll: () => void;
}

export function SettingsView({
  profile,
  sampleCount,
  onSaveProfile,
  onRerunOnboarding,
  onExportJson,
  onRemoveSampleData,
  onResetDemo,
  onClearAll,
}: SettingsViewProps) {
  const [name, setName] = useState(profile.name || '');
  const [industries, setIndustries] = useState<string[]>(profile.industries || []);
  const [confirmAction, setConfirmAction] = useState<'remove-sample' | 'reset' | 'clear' | null>(null);

  useEffect(() => {
    setName(profile.name || '');
    setIndustries(profile.industries || []);
  }, [profile]);

  const toggleIndustry = (ind: string) => {
    setIndustries((prev) => (prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind]));
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-6 border-b border-[#222A36]">
        <p className="text-xs uppercase tracking-[0.14em] text-[#438DFF] font-medium mb-1.5">Settings</p>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F1F4F9]">Workspace & Data</h1>
        <p className="text-sm text-[#929BAA] mt-1">
          Manage your profile, export a backup of your stories, or manage sample data separately from your personal archive.
        </p>
      </div>

      {/* Section 1: Safe Profile Settings */}
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#F1F4F9]">Personal Profile</h2>
        <div>
          <label className="block text-xs font-medium text-[#929BAA] mb-1.5">Display Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your first name"
            className="w-full max-w-sm bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-sm text-[#F1F4F9] outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#929BAA] mb-2">Target Industries</label>
          <div className="flex flex-wrap gap-2">
            {INDUSTRY_OPTIONS.map((ind) => {
              const active = industries.includes(ind);
              return (
                <button
                  key={ind}
                  type="button"
                  onClick={() => toggleIndustry(ind)}
                  className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                    active
                      ? 'bg-[#438DFF]/15 border-[#438DFF] text-[#F1F4F9]'
                      : 'bg-[#0E1219] border-[#222A36] text-[#929BAA]'
                  }`}
                >
                  {ind}
                </button>
              );
            })}
          </div>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onSaveProfile({ ...profile, name: name.trim(), industries })}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md"
          >
            <Save className="w-3.5 h-3.5" /> Save Profile
          </button>
        </div>
      </div>

      {/* Section 2: Safe Backup & Walkthrough */}
      <div className="bg-[#131923] border border-[#222A36] rounded-lg p-6 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-[#F1F4F9]">Backup & Walkthrough</h2>
          <p className="text-xs text-[#929BAA] mt-0.5">
            Download a copy of your archive anytime or revisit the welcome introduction.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
          >
            <Download className="w-3.5 h-3.5 text-[#438DFF]" /> Export My Archive
          </button>
          <button
            type="button"
            onClick={onRerunOnboarding}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#0E1219] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
          >
            <Compass className="w-3.5 h-3.5" /> Open Welcome Walkthrough
          </button>
        </div>
      </div>

      {/* Section 3: Clearly Separated Destructive / Reset Actions */}
      <div className="bg-[#131923] border border-red-500/25 rounded-lg p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-[#D99B26] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-semibold text-[#F1F4F9]">Sample Data & Destructive Actions</h2>
            <p className="text-xs text-[#929BAA] mt-0.5 leading-relaxed">
              These actions modify or remove stored records. You will be asked to confirm before anything is erased.
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-[#F1F4F9]">Remove Sample Data Only</div>
              <p className="text-[11px] text-[#929BAA] mt-0.5">
                Deletes the {sampleCount} preloaded sample records while keeping all of your personal experiences, answers, and sessions intact.
              </p>
            </div>
            <button
              type="button"
              disabled={sampleCount === 0}
              onClick={() => setConfirmAction('remove-sample')}
              className="px-3.5 py-2 text-xs font-medium bg-[#131923] hover:bg-[#1A2230] disabled:opacity-40 text-[#D99B26] border border-[#D99B26]/30 rounded-md shrink-0"
            >
              Remove Sample Data
            </button>
          </div>

          <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-[#F1F4F9]">Restore Sample Workspace</div>
              <p className="text-[11px] text-[#929BAA] mt-0.5">
                Replaces your current archive and answers with the original 5 sample experiences.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmAction('reset')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#131923] hover:bg-[#1A2230] text-[#D99B26] border border-[#D99B26]/30 rounded-md shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restore Sample Data
            </button>
          </div>

          <div className="p-3.5 rounded-md bg-[#0E1219] border border-red-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-red-300">Clear All Workspace Data</div>
              <p className="text-[11px] text-[#929BAA] mt-0.5">
                Permanently deletes every experience, saved answer, competency link, and practice session.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmAction('clear')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-md shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear All Data
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmAction === 'remove-sample'}
        title="Remove Sample Data"
        message="This will remove only the preloaded Sample Data experiences and sample answer while preserving all of your own records. Continue?"
        confirmLabel="Remove Sample Data"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          onRemoveSampleData();
          setConfirmAction(null);
        }}
      />

      <ConfirmModal
        open={confirmAction === 'reset'}
        title="Restore Sample Workspace"
        message="This will replace your current archive, competency links, and saved answers with the 5 sample experiences. Export a backup first if you want to keep your existing work."
        confirmLabel="Restore Sample Data"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          onResetDemo();
          setConfirmAction(null);
        }}
      />

      <ConfirmModal
        open={confirmAction === 'clear'}
        title="Clear All Data"
        message="This will permanently delete all experiences, saved answers, and practice sessions from this browser. This cannot be undone."
        confirmLabel="Clear Everything"
        danger
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          onClearAll();
          setConfirmAction(null);
        }}
      />
    </div>
  );
}
