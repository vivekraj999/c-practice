import React, { useState } from 'react';
import { HealthTwinProfile } from '../types';
import { 
  Dna, 
  Baby, 
  Plus, 
  X, 
  History, 
  Pill, 
  ShieldAlert, 
  Sparkles, 
  Info,
  UserCheck,
  Zap
} from 'lucide-react';

interface HealthTwinProps {
  twin: HealthTwinProfile;
  onUpdate: (updatedTwin: HealthTwinProfile) => void;
}

export function HealthTwin({ twin, onUpdate }: HealthTwinProps) {
  const [newReport, setNewReport] = useState('');
  const [newMed, setNewMed] = useState('');
  const [newRisk, setNewRisk] = useState('');

  const handleAgeChange = (val: number) => {
    onUpdate({
      ...twin,
      age: val
    });
  };

  const addReport = () => {
    if (!newReport.trim()) return;
    if (twin.pastReports.includes(newReport.trim())) return;
    onUpdate({
      ...twin,
      pastReports: [...twin.pastReports, newReport.trim()]
    });
    setNewReport('');
  };

  const removeReport = (indexToRemove: number) => {
    onUpdate({
      ...twin,
      pastReports: twin.pastReports.filter((_, idx) => idx !== indexToRemove)
    });
  };

  const addMed = () => {
    if (!newMed.trim()) return;
    if (twin.medications.includes(newMed.trim())) return;
    onUpdate({
      ...twin,
      medications: [...twin.medications, newMed.trim()]
    });
    setNewMed('');
  };

  const removeMed = (indexToRemove: number) => {
    onUpdate({
      ...twin,
      medications: twin.medications.filter((_, idx) => idx !== indexToRemove)
    });
  };

  const addRisk = () => {
    if (!newRisk.trim()) return;
    if (twin.healthRisks.includes(newRisk.trim())) return;
    onUpdate({
      ...twin,
      healthRisks: [...twin.healthRisks, newRisk.trim()]
    });
    setNewRisk('');
  };

  const removeRisk = (indexToRemove: number) => {
    onUpdate({
      ...twin,
      healthRisks: twin.healthRisks.filter((_, idx) => idx !== indexToRemove)
    });
  };

  // Quick preset helpers
  const quickMedications = ['Metformin 500mg', 'Amlodipine 5mg', 'Lisinopril 10mg', 'Atorvastatin 20mg', 'Levothyroxine 50mcg'];
  const quickRisks = ['High Sodium Sensitivity', 'Family heart risk history', 'Low Kidney Filtration (gFR)', 'Caffeine sensitivity'];
  const quickReports = ['HbA1c test (7.2%)', 'Elevated Liver Enzymes (2024)', 'Mild Microcytic Anemia (2025)', 'ECG Borderline Left Axis'];

  return (
    <div 
      id="medilearn-health-twin-panel" 
      className="bg-black/55 border border-white/10 rounded-2xl p-5 md:p-6 space-y-6 shadow-2xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-36 h-36 bg-brand-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header section with description and twin concept */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="bg-brand-500/15 text-brand-400 p-2.5 rounded-xl border border-brand-500/20">
            <Dna className="w-5 h-5 shrink-0 text-brand-500 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-white uppercase tracking-tight">AI Health Twin Engine</h3>
              <span className="text-[9px] uppercase font-black text-brand-400 bg-brand-400/15 px-1.5 py-0.5 rounded border border-brand-400/25 animate-pulse">
                Cognitive Lock
              </span>
            </div>
            <p className="text-[11px] text-gray-300 font-medium">
              Create a personalized digital twin representing biometric context. The AI dialogue tutor connects with this state to provide customized guidance.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 px-3 py-1.5 rounded-lg text-[10px] font-bold self-start md:self-center">
          <UserCheck className="w-3.5 h-3.5 shrink-0" />
          Sync State: Active Memory
        </div>
      </div>

      {/* Main Grid: Info form and graphic wireframe of digital twin */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Digital Twin visual representation wireframe */}
        <div className="lg:col-span-5 bg-black/45 border border-white/5 rounded-xl p-5 flex flex-col justify-between space-y-5 relative">
          <div className="space-y-1.5">
            <span className="text-[9px] font-black uppercase text-brand-400 tracking-widest block">Simulation Workspace</span>
            <h4 className="text-xs font-bold text-white uppercase">Twin Biometric Blueprint</h4>
          </div>

          {/* Graphical wireframe */}
          <div className="py-6 flex flex-col items-center justify-center relative">
            <div className="relative flex items-center justify-center">
              {/* Spinning DNA aura */}
              <div className="absolute w-32 h-32 rounded-full border border-dashed border-brand-500/25 animate-spin"></div>
              <div className="absolute w-40 h-40 rounded-full border border-dotted border-brand-500/10 animate-[spin_10s_linear_infinite]"></div>
              
              {/* Central avatar */}
              <div className="relative bg-brand-950/90 border-2 border-brand-500/40 w-24 h-24 rounded-full flex flex-col items-center justify-center shadow-xl space-y-1 z-10">
                <Dna className="w-8 h-8 text-brand-400 shrink-0" />
                <span className="text-[10px] font-black tracking-tight text-white">{twin.age || '—'} Years Old</span>
              </div>
            </div>

            {/* Dynamic visual status rings */}
            <div className="mt-5 text-center space-y-1 index-z-10 bg-black/50 py-2.5 px-3.5 rounded-lg border border-white/5">
              <span className="text-[8.5px] uppercase tracking-widest text-gray-400 font-black block">Active Registers</span>
              <div className="flex items-center gap-3.5 text-[9.5px] font-mono font-bold text-brand-300">
                <span>REPORTS: {twin.pastReports.length}</span>
                <span>DRUGS: {twin.medications.length}</span>
                <span>RISKS: {twin.healthRisks.length}</span>
              </div>
            </div>
          </div>

          {/* Quick instructions */}
          <div className="bg-brand-500/5 p-3 rounded-lg border border-brand-500/10 space-y-1 text-[10.5px] text-gray-300">
            <div className="flex items-center gap-1.5 font-bold text-brand-300">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              How this works:
            </div>
            <p className="leading-relaxed font-semibold">
              Instead of asking "What is elevated creatinine?" as a generic lesson card, having a kidney risk logged triggers the ai helper to compare results against <span className="text-white">your exact logged factors and current medicine.</span>
            </p>
          </div>
        </div>

        {/* Right column: Form entry fields */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Target 1: Age control */}
          <div className="space-y-2 bg-white/5 p-4 rounded-xl border border-white/5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-white flex items-center gap-2">
                <Baby className="w-4 h-4 text-brand-400" />
                1. Biometric Age Register
              </label>
              <span className="text-[10px] font-mono text-gray-400 font-bold">{twin.age} Years</span>
            </div>
            
            <div className="flex items-center gap-4">
              <input 
                type="range" 
                min="1" 
                max="100" 
                value={twin.age} 
                onChange={(e) => handleAgeChange(parseInt(e.target.value))}
                className="w-full h-1.5 bg-black/45 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
              <input 
                type="number"
                min="1"
                max="100"
                value={twin.age}
                onChange={(e) => handleAgeChange(parseInt(e.target.value) || 0)}
                className="w-16 bg-black/45 border border-white/10 rounded px-2 py-1 text-center text-xs font-bold text-white focus:ring-1 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Target 2: Past reports list */}
          <div className="space-y-2 bg-white/5 p-4 rounded-xl border border-white/5">
            <label className="text-xs font-black text-white flex items-center gap-2">
              <History className="w-4 h-4 text-sky-400" />
              2. Past Reports & Medical History
            </label>
            
            <div className="flex gap-2">
              <input 
                type="text"
                value={newReport}
                onChange={(e) => setNewReport(e.target.value)}
                placeholder="e.g. HbA1c test (7.2%), border line cholesterol..."
                className="flex-1 bg-black/45 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:ring-1 focus:ring-brand-500 focus:outline-none font-medium"
              />
              <button 
                onClick={addReport}
                className="bg-sky-500 hover:bg-sky-600 px-3 rounded-lg text-white font-black text-xs cursor-pointer transition-colors flex items-center gap-1 shrink-0"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            {/* List active reports */}
            {twin.pastReports.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {twin.pastReports.map((item, idx) => (
                  <span 
                    key={idx} 
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold bg-sky-500/10 text-sky-300 border border-sky-500/25 px-2.5 py-1 rounded-lg"
                  >
                    {item}
                    <button onClick={() => removeReport(idx)} className="text-sky-300 hover:text-red-400 cursor-pointer">
                      <X className="w-3 h-3 hover:scale-110 active:scale-90" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-gray-400 italic">No past reports added. Quick-add presets below:</p>
            )}

            {/* Quick add presets */}
            <div className="flex flex-wrap gap-1 pt-1 border-t border-white/5">
              {quickReports.map((item) => (
                <button
                  key={item}
                  disabled={twin.pastReports.includes(item)}
                  onClick={() => onUpdate({ ...twin, pastReports: [...twin.pastReports, item] })}
                  className="text-[9px] font-bold text-gray-400 hover:text-sky-300 bg-black/25 hover:bg-black/60 border border-white/5 rounded px-1.5 py-0.5 transition-colors disabled:opacity-30 disabled:pointer-events-none"
                >
                  + {item}
                </button>
              ))}
            </div>
          </div>

          {/* Target 3: Active medications */}
          <div className="space-y-2 bg-white/5 p-4 rounded-xl border border-white/5">
            <label className="text-xs font-black text-white flex items-center gap-2">
              <Pill className="w-4 h-4 text-emerald-400" />
              3. Current Active Medications
            </label>
            
            <div className="flex gap-2">
              <input 
                type="text"
                value={newMed}
                onChange={(e) => setNewMed(e.target.value)}
                placeholder="e.g. Metformin 500mg daily, Amlodipine 5mg..."
                className="flex-1 bg-black/45 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:ring-1 focus:ring-brand-500 focus:outline-none font-medium"
              />
              <button 
                onClick={addMed}
                className="bg-emerald-500 hover:bg-emerald-600 px-3 rounded-lg text-white font-black text-xs cursor-pointer transition-colors flex items-center gap-1 shrink-0"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            {/* List active medications */}
            {twin.medications.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {twin.medications.map((item, idx) => (
                  <span 
                    key={idx} 
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 px-2.5 py-1 rounded-lg"
                  >
                    {item}
                    <button onClick={() => removeMed(idx)} className="text-emerald-300 hover:text-red-400 cursor-pointer">
                      <X className="w-3 h-3 hover:scale-110 active:scale-90" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-gray-400 italic">No medications logged. Quick-add presets below:</p>
            )}

            {/* Quick add presets */}
            <div className="flex flex-wrap gap-1 pt-1 border-t border-white/5">
              {quickMedications.map((item) => (
                <button
                  key={item}
                  disabled={twin.medications.includes(item)}
                  onClick={() => onUpdate({ ...twin, medications: [...twin.medications, item] })}
                  className="text-[9px] font-bold text-gray-400 hover:text-emerald-300 bg-black/25 hover:bg-black/60 border border-white/5 rounded px-1.5 py-0.5 transition-colors disabled:opacity-30 disabled:pointer-events-none"
                >
                  + {item}
                </button>
              ))}
            </div>
          </div>

          {/* Target 4: Chronic health risks/predispositions */}
          <div className="space-y-2 bg-white/5 p-4 rounded-xl border border-white/5">
            <label className="text-xs font-black text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-orange-400" />
              4. Biometric Health Risks / Chronic Factors
            </label>
            
            <div className="flex gap-2">
              <input 
                type="text"
                value={newRisk}
                onChange={(e) => setNewRisk(e.target.value)}
                placeholder="e.g. High salt affinity, high blood glucose pressure..."
                className="flex-1 bg-black/45 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:ring-1 focus:ring-brand-500 focus:outline-none font-medium"
              />
              <button 
                onClick={addRisk}
                className="bg-orange-500 hover:bg-orange-600 px-3 rounded-lg text-white font-black text-xs cursor-pointer transition-colors flex items-center gap-1 shrink-0"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            {/* List active risks */}
            {twin.healthRisks.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {twin.healthRisks.map((item, idx) => (
                  <span 
                    key={idx} 
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold bg-orange-500/10 text-orange-300 border border-orange-500/25 px-2.5 py-1 rounded-lg"
                  >
                    {item}
                    <button onClick={() => removeRisk(idx)} className="text-orange-300 hover:text-red-400 cursor-pointer">
                      <X className="w-3 h-3 hover:scale-110 active:scale-90" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-gray-400 italic">No health risks logged. Quick-add presets below:</p>
            )}

            {/* Quick add presets */}
            <div className="flex flex-wrap gap-1 pt-1 border-t border-white/5">
              {quickRisks.map((item) => (
                <button
                  key={item}
                  disabled={twin.healthRisks.includes(item)}
                  onClick={() => onUpdate({ ...twin, healthRisks: [...twin.healthRisks, item] })}
                  className="text-[9px] font-bold text-gray-400 hover:text-orange-300 bg-black/25 hover:bg-black/60 border border-white/5 rounded px-1.5 py-0.5 transition-colors disabled:opacity-30 disabled:pointer-events-none"
                >
                  + {item}
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Prominent Educational Notice */}
      <div className="bg-emerald-500/5 p-3.5 rounded-xl border border-emerald-500/10 flex items-start gap-3">
        <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <h5 className="text-[10px] font-extrabold text-emerald-300 uppercase tracking-widest">
            Cognitive Medical Companion Memory
          </h5>
          <p className="text-[10px] text-gray-300 leading-relaxed font-semibold">
            By modifying this digital representation, you're informing the chatbot's system instructions. When you dialog with the tutor below, instead of standard dictionary explanations, it acts as a concierge, explicitly referencing how your parameters relate to your logged Age, Meds, and Risks.
          </p>
        </div>
      </div>
    </div>
  );
}
