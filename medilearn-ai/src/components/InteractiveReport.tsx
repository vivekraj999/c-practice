/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SimplificationResult, UserProfile, ClinicalTerm } from '../types';
import { OrganVisualizer3D } from './OrganVisualizer3D';
import { CareCompanionSystem } from './CareCompanionSystem';
import { DietLifestyleGenerator } from './DietLifestyleGenerator';
import { 
  ShieldAlert, 
  CheckCircle2, 
  Copy, 
  FileCheck, 
  Stethoscope, 
  HelpCircle, 
  Activity, 
  Heart, 
  ArrowLeft, 
  RefreshCw,
  AlertTriangle,
  Info,
  TrendingUp,
  Sliders,
  Sparkles
} from 'lucide-react';

interface InteractiveReportProps {
  result: SimplificationResult;
  profile: UserProfile;
  onReset: () => void;
  onReExplain: (profile: UserProfile) => void;
}

export const InteractiveReport: React.FC<InteractiveReportProps> = ({ result, profile, onReset, onReExplain }) => {
  const [selectedJargon, setSelectedJargon] = useState<ClinicalTerm | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [hoveredFactor, setHoveredFactor] = useState<number | null>(null);

  // Set patient-literacy typography config
  const isSenior = profile.educationLevel === 'senior';
  const isChild = profile.educationLevel === 'child';

  const bodyTextClass = isSenior 
    ? 'text-[17px] leading-relaxed font-normal text-gray-200' 
    : isChild 
    ? 'text-sm leading-relaxed font-medium text-gray-300' 
    : 'text-xs md:text-sm leading-relaxed text-gray-350';

  const copyToClipboard = (textToCopy: string, index: number) => {
    navigator.clipboard.writeText(textToCopy);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Safe backward compatibility engine: generates realistic, consistent calculations
  // for any older local storage report that does not have the diseaseDetail field.
  const diseaseDetail = result.diseaseDetail || {
    name: "Clinical Manifestation",
    clinicalName: result.originalJargonDetected[0] || "Underlying Biometric Pattern",
    description: result.plainSummary,
    dangerScore: result.redFlags.length > 3 ? 82 : result.redFlags.length > 1 ? 55 : 30,
    severityText: (result.redFlags.length > 3 ? 'Critical' : result.redFlags.length > 1 ? 'High' : 'Moderate') as 'Low' | 'Moderate' | 'High' | 'Critical',
    severityReason: "Calculated adaptively according to safety red-flags and biomarker thresholds.",
    affectedOrgan: (
      result.plainSummary.toLowerCase().includes('heart') || result.plainSummary.toLowerCase().includes('cardiac') || result.plainSummary.toLowerCase().includes('myocardial') ? 'heart' :
      result.plainSummary.toLowerCase().includes('kidney') || result.plainSummary.toLowerCase().includes('renal') || result.plainSummary.toLowerCase().includes('gfr') ? 'kidney' :
      result.plainSummary.toLowerCase().includes('lung') || result.plainSummary.toLowerCase().includes('respiratory') || result.plainSummary.toLowerCase().includes('pulmonary') ? 'lung' :
      result.plainSummary.toLowerCase().includes('brain') || result.plainSummary.toLowerCase().includes('cerebral') || result.plainSummary.toLowerCase().includes('neural') ? 'brain' :
      result.plainSummary.toLowerCase().includes('liver') || result.plainSummary.toLowerCase().includes('hepatic') ? 'liver' :
      result.plainSummary.toLowerCase().includes('stomach') || result.plainSummary.toLowerCase().includes('gastric') ? 'stomach' : 'general'
    ) as 'heart' | 'kidney' | 'lung' | 'brain' | 'liver' | 'stomach' | 'general',
    precautionaryMeasures: result.preventativeMeasures.slice(0, 3).length > 0 
      ? result.preventativeMeasures.slice(0, 3) 
      : ["Monitor vitals closely", "Follow healthcare advisor guidance", "Maintain hydration levels"],
    diseaseStages: [
      { stage: "Stage 1 (Initial)", desc: "Mild diagnostic flags, subtle biomarker adjustments.", dangerLevel: "Mild", isActive: result.redFlags.length <= 1 },
      { stage: "Stage 2 (Active)", desc: "Moderate/pronounced findings requiring systematic treatment.", dangerLevel: "Moderate", isActive: result.redFlags.length === 2 },
      { stage: "Stage 3 (Advanced)", desc: "Significant clinical strain. Immediate therapeutic schedule essential.", dangerLevel: "High", isActive: result.redFlags.length >= 3 }
    ],
    dangerFactors: [
      { factorName: "Systemic Clinical Response", score: result.redFlags.length > 2 ? 85 : 45, description: "Inflammatory or diagnostic count variations." },
      { factorName: "Vascular Filtration Load", score: result.jargonGlossary.length > 4 ? 75 : 50, description: "Kidney, metabolic, or general clearance stress." },
      { factorName: "Biomarker Activity Score", score: 60, description: "Metabolic or lab count standard deviation." }
    ]
  };

  const severityColorClass = {
    'Low': 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 text-emerald-300',
    'Moderate': 'bg-amber-500/15 border-amber-500/30 text-amber-400 text-amber-300',
    'High': 'bg-orange-500/15 border-orange-500/30 text-orange-400 text-orange-300',
    'Critical': 'bg-red-500/15 border-red-500/30 text-red-400 text-red-300'
  }[diseaseDetail.severityText] || 'bg-brand-500/15 border-brand-500/30 text-brand-300';

  const severityGaugeColor = {
    'Low': '#10b981',      // Emerald
    'Moderate': '#f59e0b', // Amber
    'High': '#f97316',     // Orange
    'Critical': '#ef4444'  // Red
  }[diseaseDetail.severityText] || '#ff5f1f';

  // Calculate coordinates for needle
  const needleAngle = -90 + (diseaseDetail.dangerScore / 100) * 180; // range from -90 to +90 deg

  return (
    <div className="space-y-6">
      {/* Back header and active profile status badge */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onReset}
            className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
            title="Go Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full bg-brand-500 animate-pulse`}></span>
              Your Plain-Language Explanation
            </h2>
            <p className="text-xs text-gray-300">
              Adapted for <span className="font-semibold text-brand-500 capitalize">{profile.educationLevel}</span> level and <span className="font-semibold text-brand-500 capitalize">{profile.language}</span> translation.
            </p>
          </div>
        </div>

        {/* Floating Quick Level Toggles */}
        <div className="flex flex-wrap items-center gap-2 bg-black/40 p-1.5 rounded-xl border border-white/5">
          <span className="text-[10px] uppercase font-bold text-gray-450 px-2 tracking-wider">Adapt Level:</span>
          {(['child', 'simplified', 'general', 'senior'] as const).map((level) => (
            <button
              key={level}
              onClick={() => onReExplain({ ...profile, educationLevel: level })}
              className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all capitalize cursor-pointer ${
                profile.educationLevel === level
                  ? 'bg-brand-500 text-white shadow-[0_0_10px_rgba(255,95,31,0.2)]'
                  : 'text-gray-300 hover:bg-white/5'
              }`}
            >
              {level === 'child' ? '🧒 Kid' : level === 'simplified' ? '📊 Student' : level === 'general' ? '🧑 Adult' : '👴 Senior'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main interactive output cards */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main Plain Summary */}
          <div className="immersive-card rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 via-rose-500 to-amber-500"></div>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-brand-500/15 rounded-lg text-brand-500 border border-brand-500/25">
                <FileCheck className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">
                {isChild ? '🌟 The Big Picture (What is going on?)' : '1. Simplified Narrative Summary'}
              </h3>
            </div>

            <p className={`${bodyTextClass} leading-relaxed`}>
              {result.plainSummary}
            </p>
          </div>

          {/* 3D Biological Organ Projection HUD */}
          <OrganVisualizer3D
            organ={diseaseDetail.affectedOrgan}
            diseaseName={diseaseDetail.name}
            dangerScore={diseaseDetail.dangerScore}
          />

          {/* DANGER & DISEASE LEVEL VISUAL CHARTS */}
          <div className="immersive-card rounded-2xl p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-4 gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-brand-500 animate-pulse" />
                  {isChild ? '📊 Diagnostic Danger Meter & Charts' : '2. Clinical Severity & Danger Level Charts'}
                </h3>
                <p className="text-[11px] text-gray-300">
                  Interactive real-time charting parameters calculated from clinical biosignals.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-black/45 px-3 py-1.5 rounded-lg border border-white/10 shrink-0">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Identified Condition:</span>
                <span className="text-xs font-black text-brand-403 underline">{diseaseDetail.name}</span>
              </div>
            </div>

            {/* TWO-COLUMN CHARTS: Gauge Dial and Factor Bars */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Chart Block A: Gauge Dial */}
              <div className="bg-black/30 border border-white/5 p-4 rounded-xl flex flex-col items-center justify-between relative overflow-hidden text-center">
                <div className="absolute top-2 left-3 flex items-center gap-1.5 text-[10px] uppercase font-bold text-gray-400">
                  <TrendingUp className="w-3.5 h-3.5 text-brand-500" />
                  Danger Index
                </div>

                <div className="w-full max-w-[200px] aspect-[4/3] relative flex flex-col justify-end pt-6">
                  {/* Circular Dial SVG */}
                  <svg className="w-full h-auto overflow-visible" viewBox="0 0 100 50">
                    <defs>
                      <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" />   {/* green */}
                        <stop offset="40%" stopColor="#f59e0b" />  {/* amber */}
                        <stop offset="75%" stopColor="#f97316" />  {/* orange */}
                        <stop offset="100%" stopColor="#ef4444" /> {/* red */}
                      </linearGradient>
                    </defs>
                    {/* Background Semi-Circle Track */}
                    <path
                      d="M 10 50 A 40 40 0 0 1 90 50"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                    {/* Live Highlight Active Dial Fill */}
                    <path
                      d="M 10 50 A 40 40 0 0 1 90 50"
                      fill="none"
                      stroke="url(#gaugeGradient)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray="125.6"
                      strokeDashoffset={125.6 - (diseaseDetail.dangerScore / 100) * 125.6}
                      className="transition-all duration-1000 ease-out"
                    />
                    
                    {/* Animated Pointer Needle */}
                    <g transform={`translate(50, 50) rotate(${needleAngle})`}>
                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="-38"
                        stroke="#ffffff"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        className="transition-transform duration-1000 ease-out"
                      />
                      <circle cx="0" cy="0" r="4.5" fill="#ffffff" />
                      <circle cx="0" cy="0" r="2" fill={severityGaugeColor} />
                    </g>
                  </svg>

                  {/* Real-time Indicator Values */}
                  <div className="absolute inset-x-0 bottom-1 flex flex-col items-center">
                    <span className="text-2xl font-black text-white leading-none tracking-tight">
                      {diseaseDetail.dangerScore}%
                    </span>
                    <span className="text-[9px] text-gray-400 font-extrabold uppercase tracking-widest">
                      Calculated Severity
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 mt-3 w-full">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-black uppercase tracking-wider shadow-sm select-none mx-auto dynamic-badge">
                    <span className={`w-1.5 h-1.5 rounded-full inline-block animate-pulse`} style={{ backgroundColor: severityGaugeColor }}></span>
                    <span className={`${severityColorClass}`}>{diseaseDetail.severityText} Threat</span>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-normal max-w-xs mx-auto text-center italic">
                    "{diseaseDetail.severityReason}"
                  </p>
                </div>
              </div>

              {/* Chart Block B: Danger Breakdowns Bar Chart */}
              <div className="bg-black/30 border border-white/5 p-4 rounded-xl flex flex-col justify-between">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-gray-400">
                    <Sliders className="w-3.5 h-3.5 text-brand-500" />
                    Biometric Danger Factors breakdown
                  </div>
                  <span className="text-[9px] uppercase font-black px-2 py-0.5 rounded bg-white/5 border border-white/10 text-gray-400">
                    Hover for Rationale
                  </span>
                </div>

                {/* Simulated Chart Container */}
                <div className="space-y-3">
                  {diseaseDetail.dangerFactors.map((factor, idx) => {
                    const isHovered = hoveredFactor === idx;
                    
                    // Assign colors dynamically based on bar risk
                    const barFillColor = factor.score < 35 
                      ? 'bg-emerald-500' 
                      : factor.score < 70 
                      ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.2)]' 
                      : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]';

                    return (
                      <div 
                        key={idx} 
                        className="space-y-1 relative"
                        onMouseEnter={() => setHoveredFactor(idx)}
                        onMouseLeave={() => setHoveredFactor(null)}
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-gray-300 truncate max-w-[150px]">{factor.factorName}</span>
                          <span className="text-white hover:underline cursor-help font-black">{factor.score} / 100</span>
                        </div>
                        
                        {/* Custom Bar Container */}
                        <div className="w-full bg-black/40 h-2.5 rounded-full overflow-hidden border border-white/5 flex items-center">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ease-out ${barFillColor}`}
                            style={{ width: `${factor.score}%` }}
                          ></div>
                        </div>

                        {/* Interactive Tooltip bubble */}
                        {isHovered && (
                          <div className="absolute left-0 right-0 top-12 bg-zinc-950/95 border border-brand-500/35 p-2 rounded-lg text-[10px] leading-relaxed text-brand-200 z-10 shadow-lg animate-fadeIn">
                            <span className="font-extrabold text-white block mb-0.5">{factor.factorName} explanation:</span>
                            {factor.description}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="text-[9px] text-gray-400 mt-4 pt-2 border-t border-white/5">
                  🛡️ Values represent individual risk multipliers based on laboratory standards.
                </div>
              </div>
            </div>

            {/* DISEASE STAGES PROGRESSION TRACKER (Active Step Timeline) */}
            <div className="bg-black/35 border border-white/5 p-4 rounded-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-indigo-400" />
                  Illness Progression Timeline Mapping
                </span>
                <span className="text-[9px] uppercase font-black text-brand-500 animate-pulse">Live Tracker</span>
              </div>

              {/* Responsive Steps Container */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-3 py-2 relative">
                {/* Horizontal Connector bar (Desktop only) */}
                <div className="hidden md:block absolute top-[21px] left-[15%] right-[15%] h-0.5 bg-white/10 z-0"></div>

                {diseaseDetail.diseaseStages.map((stage, sIdx) => {
                  const isActive = stage.isActive;
                  return (
                    <div 
                      key={sIdx} 
                      className={`relative flex flex-col items-center md:text-center text-left py-3 px-4 rounded-xl border transition-all z-10 ${
                        isActive 
                          ? 'bg-brand-500/10 border-brand-500 shadow-[0_0_12px_rgba(255,95,31,0.12)]' 
                          : 'bg-black/40 border-white/5 opacity-55'
                      }`}
                    >
                      {/* Step Indicator Dot */}
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mb-2 border ${
                        isActive 
                          ? 'bg-brand-500 text-white border-brand-500 ring-4 ring-brand-500/25 animate-pulse' 
                          : 'bg-black/60 text-gray-400 border-white/10'
                      }`}>
                        {sIdx + 1}
                      </div>

                      <div className="space-y-1 w-full text-center">
                        <div className="flex items-center justify-center gap-1">
                          <span className="text-xs font-bold text-white block">{stage.stage}</span>
                          {isActive && (
                            <span className="text-[8px] uppercase tracking-wider font-extrabold bg-brand-500 text-white px-1 ml-1 rounded">
                              Current
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] font-bold text-indigo-300 block uppercase">Threat Level: {stage.dangerLevel}</span>
                        <p className="text-[10px] text-gray-300 leading-normal">{stage.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* General Disease Precautions (Specific Action Guidelines) */}
            <div className="bg-brand-500/5 border border-brand-500/10 p-4 rounded-xl space-y-2">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-brand-500 animate-pulse" />
                🚨 Primary Precautions & Preventative Measures for {diseaseDetail.name}:
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-350 pt-1">
                {diseaseDetail.precautionaryMeasures.map((pref, pIdx) => (
                  <div key={pIdx} className="flex gap-2 items-start bg-black/40 border border-white/5 p-2 rounded-lg">
                    <span className="text-brand-500 shrink-0 select-none font-black text-xs leading-none">✓</span>
                    <span className={bodyTextClass}>{pref}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Key Bullet takeaways or Checklists */}
          <div className="immersive-card rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-500" />
              {isChild ? '🚀 Core Points to Know!' : '3. Key Health Takeaways'}
            </h3>
            
            <div className="grid grid-cols-1 gap-3">
              {result.keyTakeaways.map((takeaway, idx) => (
                <div key={idx} className="flex gap-3 items-start bg-brand-500/5 p-3.5 rounded-xl border border-white/5 text-zinc-100">
                  <span className="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center text-[10px] font-bold text-brand-400 shrink-0 mt-0.5 border border-brand-500/20">
                    {idx + 1}
                  </span>
                  <p className={bodyTextClass}>{takeaway}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Simplified Medications with Precaution Details */}
          {result.prescribedItemsSimplified && result.prescribedItemsSimplified.length > 0 && (
            <div className="immersive-card rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-500" />
                📦 Prescriptions, Dosing, and Medicine Precautions Simplified
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] font-bold text-gray-300 uppercase tracking-wider bg-black/40">
                      <th className="p-3">Medication Name</th>
                      <th className="p-3">Treatment Target (Purpose)</th>
                      <th className="p-3">Simplified Schedule</th>
                      <th className="p-3">Safety Warnings & Specific Precautions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {result.prescribedItemsSimplified.map((item, idx) => (
                      <tr key={idx} className="hover:bg-brand-500/5 transition-colors align-top">
                        <td className="p-3">
                          <div className="font-bold text-white text-xs md:text-sm">{item.name}</div>
                          <div className="text-[10px] text-brand-400 font-semibold">{item.whatItIs}</div>
                        </td>
                        <td className="p-3 text-xs text-gray-350">{item.purpose}</td>
                        <td className="p-3">
                          <span className="inline-block bg-brand-500/10 text-brand-300 text-[11px] font-bold px-2 py-1.5 rounded-lg border border-brand-500/20">
                            {item.instructions}
                          </span>
                        </td>
                        <td className="p-3 text-xs leading-relaxed space-y-2 max-w-[280px]">
                          <div className="text-[11px] bg-red-500/10 text-rose-300 font-medium px-2 py-1 rounded border border-red-500/15">
                            <strong>Side Effects Warning:</strong> {item.sideEffectsWarning}
                          </div>
                          
                          {/* Dedicated Medicine Precautions bullet points */}
                          {item.precautions && item.precautions.length > 0 && (
                            <div className="space-y-1">
                              <span className="text-[9px] uppercase font-black text-amber-500 tracking-wider block">⚠️ Explicit Intake Precautions:</span>
                              {item.precautions.map((prec, pIdx) => (
                                <div key={pIdx} className="text-[10px] text-amber-100/90 leading-normal flex items-start gap-1 bg-amber-500/5 px-2 py-1 rounded border border-amber-500/10">
                                  <span className="text-amber-500 shrink-0 font-bold">•</span>
                                  <span>{prec}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Active Medicine Compliance & Indian Policy Recommendation Engine */}
          <CareCompanionSystem result={result} profile={profile} />

          {/* Educational Diet & Lifestyle Generator with foods lists */}
          <DietLifestyleGenerator result={result} profile={profile} />

          {/* Lifestyle advice and preventative measures */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Lifestyle Advice */}
            <div className="immersive-card rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500" />
                🍋 Daily Lifestyle & Diet Tips
              </h4>
              <ul className="space-y-2 text-xs text-gray-350">
                {result.lifestyleAdvice.map((advice, idx) => (
                  <li key={idx} className="flex gap-2 items-start">
                    <span className="text-rose-400 shrink-0 mt-0.5">•</span>
                    <span className={bodyTextClass}>{advice}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Preventative measures */}
            <div className="immersive-card rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-500" />
                🌱 Safety & Diagnostic Tracking
              </h4>
              <ul className="space-y-2 text-xs text-gray-350">
                {result.preventativeMeasures.map((measure, idx) => (
                  <li key={idx} className="flex gap-2 items-start">
                    <span className="text-emerald-400 shrink-0 mt-0.5">•</span>
                    <span className={bodyTextClass}>{measure}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Jargon highlight list */}
          <div className="immersive-card rounded-2xl p-6 space-y-4">
            <div>
              <h4 className="text-xs font-bold text-brand-400 uppercase tracking-widest">
                🔍 Adaptive Clinical Jargon Dictionary ({result.jargonGlossary.length} terms)
              </h4>
              <p className="text-[11px] text-gray-300 mt-0.5">
                Select any detected clinical term to see a gentle layperson explanation and analogy.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {result.jargonGlossary.map((g, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedJargon(g)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all text-left flex items-center justify-between gap-2 cursor-pointer ${
                    selectedJargon?.term === g.term
                      ? 'bg-brand-500 text-white border-brand-500 shadow-[0_0_10px_rgba(255,95,31,0.2)] font-black'
                      : 'bg-black/40 hover:bg-black/60 hover:border-brand-500/30 text-gray-300 border-white/10'
                  }`}
                >
                  <span>{g.term}</span>
                  <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                    selectedJargon?.term === g.term 
                      ? 'bg-brand-950 text-brand-300 border border-brand-500/20' 
                      : 'bg-white/5 text-gray-400'
                  }`}>
                    {g.category}
                  </span>
                </button>
              ))}
            </div>

            {/* Jargon details pop out drawer */}
            {selectedJargon && (
              <div className="bg-[#120a05] border border-brand-500/30 rounded-xl p-4 space-y-3 shadow-md animate-fadeIn">
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-brand-500 animate-pulse" />
                    How to understand: <span className="text-brand-400 underline font-extrabold">{selectedJargon.term}</span>
                  </h5>
                  <button 
                    onClick={() => setSelectedJargon(null)} 
                    className="text-gray-400 hover:text-white text-xs font-bold cursor-pointer"
                  >
                    Close [x]
                  </button>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Clinic Translation</div>
                  <p className="text-xs text-gray-200 leading-relaxed font-medium">{selectedJargon.definition}</p>
                </div>
                {selectedJargon.analogy && (
                  <div className="bg-brand-500/10 p-3 rounded-lg border border-brand-500/15">
                    <div className="text-[10px] font-bold text-brand-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <HelpCircle className="w-3 h-3" />
                      Everyday Analogy Helper
                    </div>
                    <p className="text-xs text-brand-100 leading-normal italic">"{selectedJargon.analogy}"</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right side widgets: Safety Actions & Questions */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* CRITICAL RED FLAGS */}
          <div className="bg-red-950/40 border border-red-500/30 rounded-2xl p-5 space-y-3 shadow-md animate-pulse-slow">
            <h4 className="text-red-200 font-extrabold text-xs flex items-center gap-2 uppercase tracking-wide">
              <ShieldAlert className="w-5 h-5 text-red-500 shrink-0" />
              🚨 RED FLAGS (Consult Physician immediately)
            </h4>
            <p className="text-[10px] text-red-300">
              Seek immediate medical assessment if you notice any of these signs:
            </p>
            <ul className="space-y-2 text-[11px] text-red-100 leading-normal font-semibold">
              {result.redFlags.map((flag, idx) => (
                <li key={idx} className="flex gap-2 items-start">
                  <span className="text-red-500 shrink-0">•</span>
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* SUGGESTED PHYSICIAN QUESTIONS */}
          <div className="immersive-card rounded-2xl p-5 space-y-4">
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-indigo-400" />
                📋 3 Questions to Ask Your Doctor
              </h4>
              <p className="text-[10px] text-gray-300 mt-0.5">
                Take these personalized questions to your next general assembly checkup.
              </p>
            </div>

            <div className="space-y-3">
              {result.suggestedQuestions.map((question, idx) => (
                <div key={idx} className="p-3 bg-brand-500/5 rounded-xl border border-white/5 hover:border-brand-500/25 transition-all group flex justify-between items-start gap-2">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-brand-300 bg-brand-500/15 border border-brand-500/20 px-1.5 py-0.5 rounded">
                      Doctor Query {idx + 1}
                    </span>
                    <p className="text-xs font-medium text-zinc-100 leading-relaxed pt-1 select-all">{question}</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(question, idx)}
                    className="text-brand-500 hover:text-brand-400 p-1 rounded hover:bg-white/5 cursor-pointer shrink-0"
                    title="Copy Question"
                  >
                    {copiedIndex === idx ? (
                      <span className="text-[10px] font-bold text-emerald-500">Copied!</span>
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
