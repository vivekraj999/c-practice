/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserProfile, SimplificationResult, SavedReport, HealthTwinProfile } from './types';
import { PatientProfile } from './components/PatientProfile';
import { DocumentUploader } from './components/DocumentUploader';
import { InteractiveReport } from './components/InteractiveReport';
import { TutorChat } from './components/TutorChat';
import { ImpactDashboard } from './components/ImpactDashboard';
import { HealthAcademy } from './components/HealthAcademy';
import { HealthTwin } from './components/HealthTwin';
import { 
  HeartPulse, 
  Stethoscope, 
  Clock, 
  ShieldCheck, 
  History, 
  Trash2, 
  BookOpen, 
  Sparkles, 
  AlertCircle,
  Search,
  X,
  LogIn,
  LogOut
} from 'lucide-react';
import { 
  auth, 
  signOut, 
  onAuthStateChanged, 
  saveReportToCloud, 
  getSavedReportsFromCloud, 
  deleteReportFromCloud,
  User 
} from './lib/firebase';
import { AuthModal } from './components/AuthModal';

export default function App() {
  const [profile, setProfile] = useState<UserProfile>({
    educationLevel: 'general',
    learningStyle: 'conversational',
    language: 'English'
  });

  const [healthTwin, setHealthTwin] = useState<HealthTwinProfile>(() => {
    try {
      const saved = localStorage.getItem('medilearn_health_twin');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return {
      age: 45,
      pastReports: ['Type 2 Diabetes (2024)', 'Mild Fatty Liver'],
      medications: ['Metformin 500mg daily'],
      healthRisks: ['Moderate Cardiac Risk', 'High Salt Sensitivity']
    };
  });

  useEffect(() => {
    localStorage.setItem('medilearn_health_twin', JSON.stringify(healthTwin));
  }, [healthTwin]);

  const [originalText, setOriginalText] = useState('');
  const [fileName, setFileName] = useState('');
  const [analysisResult, setAnalysisResult] = useState<SimplificationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // History list
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);

  // Education milestones (to award compliance points, certificates, and increase health awareness score)
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('medilearn_completed_lessons');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error(e);
      return [];
    }
  });

  const handleCompleteLesson = (key: string) => {
    if (!completedLessons.includes(key)) {
      const next = [...completedLessons, key];
      setCompletedLessons(next);
      localStorage.setItem('medilearn_completed_lessons', JSON.stringify(next));
    }
  };

  // Auth and Search states
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Listen to Auth State Changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          // Fetch user reports from cloud
          const cloudReports = await getSavedReportsFromCloud(user.uid);
          
          // Get any existing local reports
          const localStored = localStorage.getItem('medilearn_saved_reports');
          const localReports: SavedReport[] = localStored ? JSON.parse(localStored) : [];
          
          // Sync any local-only reports to the cloud
          let merged = [...cloudReports];
          let updatedCloud = false;
          
          for (const local of localReports) {
            if (!cloudReports.some(cr => cr.id === local.id)) {
              await saveReportToCloud(user.uid, local);
              merged.push(local);
              updatedCloud = true;
            }
          }
          
          // Sort descending by medical ID or general criteria
          merged.sort((a, b) => b.dateTime.localeCompare(a.dateTime));
          setSavedReports(merged);
        } catch (e) {
          console.error("Error synchronizing with Cloud Firestore:", e);
        }
      } else {
        setCurrentUser(null);
        // Load from local storage for unauthenticated user
        try {
          const stored = localStorage.getItem('medilearn_saved_reports');
          if (stored) {
            setSavedReports(JSON.parse(stored));
          } else {
            setSavedReports([]);
          }
        } catch (e) {
          console.error("Failed to load saved reports.", e);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const saveReport = async (text: string, titleStr: string, resultData: SimplificationResult, currentProfile: UserProfile) => {
    try {
      const newReport: SavedReport = {
        id: Math.random().toString(36).substring(7),
        title: titleStr || 'Medical Simplified Report',
        dateTime: new Date().toLocaleDateString(undefined, { 
          month: 'short', 
          day: 'numeric', 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        originalText: text,
        profile: currentProfile,
        result: resultData
      };

      const updated = [newReport, ...savedReports];
      setSavedReports(updated);
      localStorage.setItem('medilearn_saved_reports', JSON.stringify(updated));

      // Persist securely to Cloud Firestore if user is authenticated
      if (currentUser) {
        await saveReportToCloud(currentUser.uid, newReport);
      }
    } catch (e) {
      console.error("Failed to save report.", e);
    }
  };

  const deleteReport = async (reportId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering card reload
    const updated = savedReports.filter((r) => r.id !== reportId);
    setSavedReports(updated);
    localStorage.setItem('medilearn_saved_reports', JSON.stringify(updated));

    // Delete securely from Cloud Firestore if user is authenticated
    if (currentUser) {
      try {
        await deleteReportFromCloud(currentUser.uid, reportId);
      } catch (err) {
        console.error("Failed to delete report from Cloud Firestore:", err);
      }
    }
  };

  const loadSavedReport = (report: SavedReport) => {
    setOriginalText(report.originalText);
    setFileName(report.title);
    setProfile(report.profile);
    setAnalysisResult(report.result);
    setErrorMessage(null);
  };

  const handleAnalyze = async (config: { text: string; imageData: string | null; mimeType: string | null; fileName?: string }) => {
    setIsLoading(true);
    setErrorMessage(null);
    setOriginalText(config.text);
    setFileName(config.fileName || 'Scanned Medical Document');

    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: config.text,
          imageData: config.imageData,
          imageMimeType: config.mimeType,
          educationLevel: profile.educationLevel,
          learningStyle: profile.learningStyle,
          language: profile.language
        })
      });

      if (!response.ok) {
        throw new Error('Clinical analysis endpoint failed. Please check your credentials or document size.');
      }

      const parsedResult: SimplificationResult = await response.json();
      setAnalysisResult(parsedResult);
      
      // Save to local storage history
      saveReport(
        config.text || 'Analyzed from image attachment.', 
        config.fileName || 'Medical Scan Report', 
        parsedResult, 
        profile
      );
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err?.message || 'An error occurred while simplifying this document. Please verify network access.');
    } finally {
      setIsLoading(false);
    }
  };

  // Fluid re-explain when user adapts educational parameters directly inside report view
  const handleReExplain = async (newProfile: UserProfile) => {
    setProfile(newProfile);
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: originalText,
          imageData: null, // text has already been extracted
          imageMimeType: null,
          educationLevel: newProfile.educationLevel,
          learningStyle: newProfile.learningStyle,
          language: newProfile.language
        })
      });

      if (!response.ok) {
        throw new Error('Failure adapting interpretation parameters.');
      }

      const parsedResult = await response.json();
      setAnalysisResult(parsedResult);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err?.message || 'Failed to re-simplify for updated profile.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetSelection = () => {
    setAnalysisResult(null);
    setOriginalText('');
    setFileName('');
    setErrorMessage(null);
  };

  return (
    <div id="medilearn-app-root" className="min-h-screen immersive-bg font-sans antialiased text-gray-100 flex flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(255,95,31,0.1),transparent_50%)] pointer-events-none"></div>
      
      {/* Clinician Patient Navbar Header */}
      <header className="bg-black/40 border-b border-white/10 backdrop-blur-md px-4 md:px-8 py-3.5 sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-brand-600 p-2 rounded-xl text-white shadow-xs shadow-brand-500/25">
              <HeartPulse className="w-5 h-5 shrink-0" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black text-white tracking-tight leading-none">MediLearn AI</h1>
                <span className="text-[10px] bg-brand-500/20 text-brand-500 font-bold px-1.5 py-0.5 rounded border border-brand-500/30">Adaptive Patient Tutor</span>
              </div>
              <p className="text-[10px] text-gray-300 mt-1 leading-none font-medium">Bridges the gap between clinics and home literacy</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-[11px] font-bold text-gray-300 uppercase tracking-widest">
              <ShieldCheck className="w-4 h-4 text-brand-500" />
              Empowered Decision Education
            </div>
            {/* Dynamic User Authentication status */}
            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="bg-brand-500/10 text-brand-300 text-xs font-bold px-3 py-2 rounded-xl border border-brand-500/35 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand-500 inline-block animate-pulse"></span>
                  <span className="hidden leading-none sm:inline text-gray-400">Vault:</span> {currentUser.email}
                </div>
                <button
                  onClick={() => signOut(auth)}
                  className="bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-extrabold px-3 py-2 rounded-xl border border-white/10 flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Sign Out of Secure Space"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="bg-brand-500 hover:bg-brand-600 text-white text-xs font-black px-4 py-2 rounded-xl border border-brand-500/20 flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(255,95,31,0.2)] cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                Access Cloud Space
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        
        {errorMessage && (
          <div className="bg-red-950/40 border border-red-500/30 text-red-100 px-4 py-3 rounded-xl flex items-start gap-2 text-xs">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h5 className="font-bold text-red-200">Interpretation Error</h5>
              <p className="text-red-300 font-medium mt-1">{errorMessage}</p>
            </div>
          </div>
        )}

        {isLoading && !analysisResult && (
          <div className="immersive-card rounded-3xl p-12 text-center flex flex-col items-center justify-center space-y-4 max-w-2xl mx-auto">
            <div className="w-12 h-12 border-4 border-white/10 border-t-brand-500 rounded-full animate-spin" />
            <div>
              <h3 className="text-sm font-bold text-white">Demystifying Medical Language...</h3>
              <p className="text-[11px] text-gray-300 mt-1 leading-relaxed">
                Gemini is translating medical terms, decoding sig schedules, generating visual household analogies, and preparing safety red alerts...
              </p>
            </div>
          </div>
        )}

        {/* Loading Overlay when re-explaining on page */}
        {isLoading && analysisResult && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center">
            <div className="immersive-card rounded-2xl p-6 flex items-center gap-4 max-w-sm">
              <div className="w-8 h-8 border-3 border-white/10 border-t-brand-500 rounded-full animate-spin shrink-0"></div>
              <div>
                <h4 className="text-xs font-bold text-white">Adapting educational levels...</h4>
                <p className="text-[10px] text-gray-300">Simplifying to target profile vocabulary immediately</p>
              </div>
            </div>
          </div>
        )}

        {/* 1. INPUT SCREEN (No simplified result yet) */}
        {!analysisResult && !isLoading && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Introductory Hero Banner */}
            <div className="bg-gradient-to-br from-brand-900/60 to-black/80 border border-brand-500/25 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-md shadow-brand-950/40">
              <div className="absolute -right-24 -bottom-24 w-80 h-80 rounded-full bg-brand-500/10 blur-3xl pointer-events-none"></div>
              <div className="absolute right-0 top-0 w-32 h-32 rounded-full bg-brand-600/10 blur-2xl pointer-events-none"></div>
              
              <div className="max-w-2xl space-y-3 relative z-10">
                <span className="text-[10px] uppercase tracking-widest bg-brand-500/20 text-brand-300 px-3 py-1 rounded-full font-extrabold border border-brand-500/30 shadow-xs shadow-brand-500/10">
                  Adaptive Health Literacy Tutor
                </span>
                <h2 className="text-xl md:text-2xl font-black tracking-tight leading-tight bg-gradient-to-r from-white via-gray-100 to-brand-300 bg-clip-text text-transparent">
                  Demystify Diagnoses, Lab Work, and Latin Prescriptions.
                </h2>
                <p className="text-xs md:text-sm text-gray-200 leading-relaxed font-medium">
                  Studies show over 80% of clinical documents, lab indicators, and prescription SIG codes are too complex for non-doctors. Tell MediLearn AI your education level, choose regular adult, junior explorer, or senior caregiver formatting, and immediately interpret clinical text into safe, comfortable home knowledge.
                </p>
              </div>
            </div>

            {/* Global Search Bar */}
            <div className="space-y-3">
              <div className="relative">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400">
                  <Search className="w-5 h-5 text-brand-500" />
                </div>
                <input
                  type="text"
                  placeholder="Filter through your interpretation history, medical terminology presets, languages, level..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-black/45 border border-white/10 rounded-2xl pl-12 pr-12 py-4 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-white placeholder-gray-455 font-medium transition-all shadow-md focus:shadow-[0_0_20px_rgba(255,95,31,0.08)]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {searchQuery && (
                <div className="bg-brand-500/10 border border-brand-500/15 rounded-xl p-3 flex items-center justify-between">
                  <p className="text-xs text-brand-300 font-semibold">
                    Formulating results matching <span className="underline font-bold">"{searchQuery}"</span>
                  </p>
                  <span className="text-[10px] uppercase font-black px-2.5 py-1 rounded bg-brand-500/20 text-brand-300 border border-brand-500/25">
                    Found {savedReports.filter(r => {
                      const q = searchQuery.toLowerCase();
                      return r.title.toLowerCase().includes(q) || r.result.plainSummary.toLowerCase().includes(q);
                    }).length} match(es)
                  </span>
                </div>
              )}
            </div>

             {/* Impact Analytics Dashboard (showing analyzed reports, literacy %, languages, patients helped) */}
             <ImpactDashboard savedReports={savedReports} completedLessons={completedLessons} />
 
             {/* Health Academy Interactive Micro Lessons (Diabetes, BP, TB/TV with multi-language and spoken voiceover support) */}
             <HealthAcademy completedLessons={completedLessons} onCompleteLesson={handleCompleteLesson} />

            {/* AI Patient Digital Health Twin Profile (Age, Past reports, Medications and Health Risks memory dashboard) */}
            <HealthTwin twin={healthTwin} onUpdate={setHealthTwin} />

            {/* Profile configuration */}
            <div className="immersive-card rounded-3xl p-6">
              <div className="mb-4">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-brand-500" />
                  Configure Target Patient Profile
                </h3>
                <p className="text-xs text-gray-300 mt-1">
                  Adjusting these changes how complex values and Latin SIG dosage items are processed.
                </p>
              </div>
              <PatientProfile profile={profile} onChange={setProfile} />
            </div>

            {/* Uploader and presets (passed searchQuery so presets filter in real-time) */}
            <DocumentUploader onAnalyze={handleAnalyze} isLoading={isLoading} searchQuery={searchQuery} />

            {/* Local/Cloud Saved History */}
            {savedReports.length > 0 && (
              <div id="saved-reports-history" className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <History className="w-4 h-4 text-brand-500" />
                    Your Saved Interpretations History
                  </h3>
                  <p className="text-xs text-gray-400">
                    {currentUser ? 'Stored securely in your patient cloud vault' : 'We preserve these locally on your secure browser'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(() => {
                    const filtered = savedReports.filter(report => {
                      if (!searchQuery.trim()) return true;
                      const query = searchQuery.toLowerCase();
                      return (
                        report.title.toLowerCase().includes(query) ||
                        report.result.plainSummary.toLowerCase().includes(query) ||
                        report.originalText.toLowerCase().includes(query) ||
                        report.profile.educationLevel.toLowerCase().includes(query) ||
                        report.profile.language.toLowerCase().includes(query) ||
                        report.result.jargonGlossary.some(g => g.term.toLowerCase().includes(query) || g.definition.toLowerCase().includes(query))
                      );
                    });

                    if (filtered.length === 0) {
                      return (
                        <div className="col-span-full py-8 text-center bg-white/5 border border-white/5 rounded-2xl">
                          <p className="text-xs text-gray-400">No matching search results in your medical history.</p>
                        </div>
                      )
                    }

                    return filtered.map((report) => (
                      <div
                        key={report.id}
                        onClick={() => loadSavedReport(report)}
                        className="p-4 immersive-card border border-white/5 hover:border-brand-500/40 hover:shadow-[0_0_15px_rgba(255,95,31,0.08)] rounded-2xl transition-all cursor-pointer flex flex-col justify-between group"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-gray-400 font-semibold flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-brand-500" />
                              {report.dateTime}
                            </span>
                            <button
                              onClick={(e) => deleteReport(report.id, e)}
                              className="text-gray-400 hover:text-red-500 p-1 rounded-md transition-all shrink-0 cursor-pointer"
                              title="Delete Interpretation"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <h4 className="text-xs font-bold text-white group-hover:text-brand-500 transition-colors">
                            {report.title}
                          </h4>
                          <p className="text-[10px] text-gray-300 truncate">
                            {report.result.plainSummary}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-white/5">
                          <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/20">
                            Profile: {report.profile.educationLevel}
                          </span>
                          <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/5 text-white/80 border border-white/10">
                            {report.profile.language}
                          </span>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. RESULT LAYOUT SCREEN (Shows simplified card + follow-up box) */}
        {analysisResult && !isLoading && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start animate-fadeIn">
            
            {/* Large Interactive Report (Column size 8) */}
            <div className="xl:col-span-8 space-y-6">
              <InteractiveReport
                result={analysisResult}
                profile={profile}
                onReset={resetSelection}
                onReExplain={handleReExplain}
              />
            </div>

            {/* Sidebar chatbot followed by raw clinical reference (Column size 4) */}
            <div id="companion-sidebar" className="xl:col-span-4 space-y-6">
              <TutorChat
                originalText={originalText}
                analysis={analysisResult}
                profile={profile}
                healthTwin={healthTwin}
              />

              {/* Active Digital Health Twin Status Indicator */}
              <div className="bg-[#120a05] border border-brand-500/15 rounded-2xl p-4.5 space-y-3 shadow-md">
                <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                  <h4 className="text-xs font-black text-white flex items-center gap-1.5 uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Cognitive Medical Twin Active
                  </h4>
                  <span className="text-[9px] uppercase font-bold text-brand-400">Remembered</span>
                </div>
                
                <div className="space-y-2 text-[11px] text-gray-200">
                  <div className="flex justify-between items-center text-[11.5px]">
                    <span className="text-gray-400 font-bold">Biometric Age:</span>
                    <span className="font-extrabold text-white">{healthTwin.age} years old</span>
                  </div>

                  {healthTwin.pastReports.length > 0 && (
                    <div className="space-y-0.5">
                      <span className="text-gray-400 text-[10px] font-bold block uppercase tracking-wider">Historical Records:</span>
                      <div className="flex flex-wrap gap-1">
                        {healthTwin.pastReports.map((r, i) => (
                          <span key={i} className="bg-sky-500/10 text-sky-450 border border-sky-500/20 px-1.5 py-0.5 rounded text-[9px] font-bold">
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {healthTwin.medications.length > 0 && (
                    <div className="space-y-0.5">
                      <span className="text-gray-400 text-[10px] font-bold block uppercase tracking-wider">Current Prescribed Care:</span>
                      <div className="flex flex-wrap gap-1">
                        {healthTwin.medications.map((m, i) => (
                          <span key={i} className="bg-emerald-500/10 text-emerald-455 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[9px] font-bold">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {healthTwin.healthRisks.length > 0 && (
                    <div className="space-y-0.5">
                      <span className="text-gray-400 text-[10px] font-bold block uppercase tracking-wider">Logged Risks:</span>
                      <div className="flex flex-wrap gap-1">
                        {healthTwin.healthRisks.map((k, i) => (
                          <span key={i} className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-1.5 py-0.5 rounded text-[9px] font-bold animate-[pulse_2s_infinite]">
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-white/5 text-[9px] text-gray-450 leading-normal">
                  💡 The AI dialogue tutor references this biometric context to offer specialized safety precautions and tailored analogies.
                </div>
              </div>

              {/* Raw File Source Reference card */}
              <div className="immersive-card rounded-2xl p-4.5 space-y-3">
                <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-brand-500" />
                    Original Clinical Text Reference
                  </h4>
                  <span className="text-[9px] uppercase font-semibold text-gray-400">ReadOnly</span>
                </div>
                <p className="text-[11px] font-mono text-gray-300 leading-normal max-h-[140px] overflow-y-auto bg-black/40 p-2.5 rounded-lg border border-white/5 whitespace-pre-line select-all">
                  {originalText || "No raw text was manually pasted (Analyzed from image attachment)."}
                </p>
                <div className="text-[10px] text-gray-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-brand-500 shrink-0 animate-pulse" />
                  Hovering words inside the main panel links to translations.
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Footer copyright */}
      <footer className="bg-black/40 border-t border-white/10 py-6 mt-12 text-center text-[11px] text-gray-400 font-medium">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 MediLearn AI Patient Education Platform • All Rights Reserved.</p>
          <p className="text-gray-400 max-w-2xl mx-auto italic font-normal">
            Disclaimer: Information generated by MediLearn AI is for educational reference and clinical terminology demystification. Always seek the advice of a physician or qualified health provider with any questions regarding personal medical diagnostic care.
          </p>
        </div>
      </footer>

      {/* Floating Authentication overlay */}
      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {}}
      />
    </div>
  );
}
