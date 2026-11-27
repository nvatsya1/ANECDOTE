import React, { useState, useEffect } from 'react';
import { Sparkles, ShieldCheck, Plus } from 'lucide-react';
import type { UserProfile } from '../types';
import { DESTINATION_GUIDES, GOAL_OPTIONS, INDUSTRY_OPTIONS } from '../data/constants';
import { AnecdoteLogo } from './SharedUI';

interface OnboardingModalProps {
  open: boolean;
  profile: UserProfile;
  onComplete: (updatedProfile: UserProfile) => void;
  onCompleteAndAdd: (updatedProfile: UserProfile) => void;
}

export function OnboardingModal({
  open,
  profile,
  onComplete,
  onCompleteAndAdd,
}: OnboardingModalProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState(profile.name || '');
  const [goals, setGoals] = useState<string[]>(profile.goals || []);
  const [industries, setIndustries] = useState<string[]>(profile.industries || []);

  useEffect(() => {
    if (open) {
      setStep(1);
      setName(profile.name || '');
      setGoals(profile.goals || []);
      setIndustries(profile.industries || []);
    }
  }, [open, profile]);

  if (!open) return null;

  const toggle = (list: string[], setList: (v: string[]) => void, val: string) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const updatedProfile: UserProfile = {
    ...profile,
    name: name.trim(),
    goals,
    industries,
    onboardingCompleted: true,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-[3px] p-4">
      <div className="w-full max-w-2xl max-h-[92vh] bg-[#131923] border border-[#222A36] rounded-lg flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-[#0E1219] border-b border-[#222A36] flex items-center justify-between">
          <AnecdoteLogo />
          <span className="text-[11px] text-[#929BAA] tabular-nums">Welcome · Step {step} of 3</span>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {step === 1 && (
            <>
              <div>
                <h2 className="text-lg font-semibold text-[#F1F4F9]">
                  Welcome to Anecdote.
                </h2>
                <p className="text-xs text-[#929BAA] mt-2 leading-relaxed">
                  Anecdote is your personal storytelling workspace. It helps you capture real work, project, and leadership experiences, uncover missing context, map your core competencies, and craft honest behavioral interview answers—without inventing achievements.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#929BAA] mb-1.5">
                  What should we call you? (Optional)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your first name"
                  className="w-full bg-[#0E1219] border border-[#222A36] focus:border-[#438DFF] rounded-md px-3 py-2 text-sm text-[#F1F4F9] outline-none"
                />
              </div>

              <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36] space-y-2">
                <div className="text-xs font-medium text-[#F1F4F9] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2E9E6B]" />
                  Built for Accuracy & Control
                </div>
                <p className="text-[11px] text-[#929BAA] leading-relaxed">
                  Preloaded stories are labeled <span className="text-[#D99B26] font-medium">Sample Data</span> so you can explore right away without confusing them with your own records. You stay in control of every fact, edit, and competency link.
                </p>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h2 className="text-base font-semibold text-[#F1F4F9]">How Your Workspace Is Organized</h2>
                <p className="text-xs text-[#929BAA] mt-1">
                  Everything starts in My Archive and flows across six connected workspaces:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DESTINATION_GUIDES.map((dest) => (
                  <div key={dest.id} className="p-3 rounded-md bg-[#0E1219] border border-[#222A36]">
                    <div className="text-xs font-semibold text-[#F1F4F9]">{dest.name}</div>
                    <p className="text-[11px] text-[#929BAA] mt-1 leading-relaxed">{dest.summary}</p>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-md bg-[#438DFF]/10 border border-[#438DFF]/25 space-y-1.5">
                <div className="text-xs font-medium text-[#438DFF] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  How AI Works in Anecdote
                </div>
                <p className="text-[11px] text-[#929BAA] leading-relaxed">
                  AI Quick Extract and Story Intelligence organize only the facts you provide and flag missing details—they never fabricate metrics. Any AI-suggested competencies in Story Map remain suggestions until you explicitly confirm them.
                </p>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h2 className="text-base font-semibold text-[#F1F4F9]">Tailor Your Workspace</h2>
                <p className="text-xs text-[#929BAA] mt-1">
                  Choose your focus areas, then add your first experience to My Archive.
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#929BAA] mb-2">Primary Goals</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {GOAL_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggle(goals, setGoals, g)}
                      className={`px-3 py-2 text-xs rounded-md border text-left transition-colors ${
                        goals.includes(g)
                          ? 'bg-[#438DFF]/15 border-[#438DFF] text-[#F1F4F9]'
                          : 'bg-[#0E1219] border-[#222A36] text-[#929BAA]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#929BAA] mb-2">Target Industries</label>
                <div className="flex flex-wrap gap-1.5">
                  {INDUSTRY_OPTIONS.map((ind) => (
                    <button
                      key={ind}
                      type="button"
                      onClick={() => toggle(industries, setIndustries, ind)}
                      className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors ${
                        industries.includes(ind)
                          ? 'bg-[#438DFF]/15 border-[#438DFF] text-[#F1F4F9]'
                          : 'bg-[#0E1219] border-[#222A36] text-[#929BAA]'
                      }`}
                    >
                      {ind}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 bg-[#0E1219] border-t border-[#222A36] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onComplete(updatedProfile)}
            className="text-xs text-[#929BAA] hover:text-[#F1F4F9]"
          >
            Skip to Overview
          </button>
          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="px-3 py-1.5 text-xs text-[#929BAA] hover:text-[#F1F4F9] bg-[#131923] border border-[#222A36] rounded-md"
              >
                Back
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="px-4 py-1.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md"
              >
                Continue
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onComplete(updatedProfile)}
                  className="px-3.5 py-1.5 text-xs font-medium bg-[#131923] hover:bg-[#1A2230] text-[#F1F4F9] border border-[#222A36] rounded-md"
                >
                  Explore Sample Workspace
                </button>
                <button
                  type="button"
                  onClick={() => onCompleteAndAdd(updatedProfile)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add My First Experience
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
