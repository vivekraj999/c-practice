/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserProfile, EducationLevel, LearningStyle } from '../types';
import { Brain, Smile, GraduationCap, Award, HelpCircle, FileText, Sparkles, MessageSquare } from 'lucide-react';

interface PatientProfileProps {
  profile: UserProfile;
  onChange: (profile: UserProfile) => void;
}

const EDUCATION_LEVELS: { id: EducationLevel; title: string; desc: string; icon: any; badgeColor: string }[] = [
  {
    id: 'child',
    title: 'Junior Explorer (Ages 8-12)',
    desc: 'Uses friendly cartoon-style analogies. Gentle explanations with zero scary terms.',
    icon: Smile,
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200'
  },
  {
    id: 'simplified',
    title: 'Simplified / Student',
    desc: 'Explanations tailored to school science levels. Keeps sentences shorter and avoids complex Latin.',
    icon: GraduationCap,
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200'
  },
  {
    id: 'general',
    title: 'Regular Adult (Default)',
    desc: 'Standard non-medical English. Precise, comprehensive, clear, and professional.',
    icon: Award,
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-200'
  },
  {
    id: 'senior',
    title: 'Seniors & Care-receivers',
    desc: 'Large comfortable display, gentle tone, focusing on memory anchors and explicit dosing checklists.',
    icon: Brain,
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200'
  },
  {
    id: 'non-native',
    title: 'Global Native (Simplified Vocab)',
    desc: 'Straightforward global English. Avoids complex idioms, slang, or overwhelming phrasing.',
    icon: HelpCircle,
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200'
  }
];

const LEARNING_STYLES: { id: LearningStyle; title: string; desc: string; icon: any }[] = [
  {
    id: 'conversational',
    title: 'Conversational Chat',
    desc: 'Explanations flow warm and naturally, like a companion doctor explaining step-by-step.',
    icon: MessageSquare
  },
  {
    id: 'bullet',
    title: 'Structured Checklist',
    desc: 'Prioritizes clean tables, clear metrics, tables, and scannable points.',
    icon: FileText
  },
  {
    id: 'analogy',
    title: 'Everyday Analogies',
    desc: 'Explains complex systems through common household tools (e.g. pumps, filters, plumbing).',
    icon: Sparkles
  },
  {
    id: 'interactive',
    title: 'Q&A Modality',
    desc: 'Prompts self-reflection with interactive checks and curated mental review prompts.',
    icon: Brain
  }
];

const LANGUAGES = [
  { code: 'English', label: 'English' },
  { code: 'Hindi (हिन्दी)', label: 'Hindi / हिन्दी' },
  { code: 'Marathi (मराठी)', label: 'Marathi / मराठी' },
  { code: 'Bangla (বাংলা)', label: 'Bangla / বাংলা' },
  { code: 'Spanish (Español)', label: 'Spanish / Español' },
  { code: 'French (Français)', label: 'French / Français' },
  { code: 'Mandarin (中文)', label: 'Mandarin / 中文' },
  { code: 'Arabic (العربية)', label: 'Arabic / العربية' },
  { code: 'Tagalog', label: 'Tagalog / Filipino' }
];

export const PatientProfile: React.FC<PatientProfileProps> = ({ profile, onChange }) => {
  const selectLevel = (level: EducationLevel) => {
    onChange({ ...profile, educationLevel: level });
  };

  const selectStyle = (style: LearningStyle) => {
    onChange({ ...profile, learningStyle: style });
  };

  const selectLanguage = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...profile, language: e.target.value });
  };

  return (
    <div id="patient-profile-section" className="space-y-6">
      {/* Language row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-brand-500/10 p-4 rounded-xl border border-brand-500/20">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-500 animate-pulse" />
            Set Interpretation Language
          </h3>
          <p className="text-xs text-gray-300">Translate the clinical jargon and explanation automatically</p>
        </div>
        <div className="relative">
          <select
            value={profile.language}
            onChange={selectLanguage}
            className="w-full md:w-64 bg-black/60 border border-white/20 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-brand-950 text-white">
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Target Level */}
      <div>
        <div className="mb-3">
          <h3 className="text-sm font-bold text-white">1. Adjust Educational Level</h3>
          <p className="text-xs text-gray-400">Tailors vocabulary, sensitivity, and sentence structures</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {EDUCATION_LEVELS.map((level) => {
            const IconComponent = level.icon;
            const isSelected = profile.educationLevel === level.id;
            return (
              <button
                key={level.id}
                type="button"
                onClick={() => selectLevel(level.id)}
                className={`text-left p-3 rounded-xl border transition-all relative ${
                  isSelected
                    ? 'border-brand-500 bg-brand-500/15 shadow-[0_0_15px_rgba(255,95,31,0.15)] ring-1 ring-brand-500/30'
                    : 'border-white/10 hover:border-white/20 bg-black/40 hover:bg-black/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-brand-500/25 text-brand-500' : 'bg-white/5 text-gray-450'}`}>
                    <IconComponent className="w-4 h-4" />
                  </div>
                  {isSelected && (
                    <span className="text-[10px] uppercase font-bold tracking-wider text-brand-500 bg-brand-500/20 px-1.5 py-0.5 rounded border border-brand-500/30">
                      Active
                    </span>
                  )}
                </div>
                <h4 className="text-xs font-bold text-white">{level.title}</h4>
                <p className="text-[10px] text-gray-300 mt-1 leading-normal">{level.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Learning Modality */}
      <div>
        <div className="mb-3">
          <h3 className="text-sm font-bold text-white">2. Adjust Layout & Learning Modality</h3>
          <p className="text-xs text-gray-400">Controls structure, formatting, and density of information</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {LEARNING_STYLES.map((style) => {
            const IconComponent = style.icon;
            const isSelected = profile.learningStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => selectStyle(style.id)}
                className={`text-left p-3 rounded-xl border transition-all ${
                  isSelected
                    ? 'border-brand-500 bg-brand-500/15 shadow-[0_0_15px_rgba(255,95,31,0.15)] ring-1 ring-brand-500/30'
                    : 'border-white/10 hover:border-white/20 bg-black/40 hover:bg-black/60'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-brand-500/25 text-brand-500' : 'bg-white/5 text-gray-450'}`}>
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-white">{style.title}</h4>
                </div>
                <p className="text-[10px] text-gray-300 leading-normal">{style.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
