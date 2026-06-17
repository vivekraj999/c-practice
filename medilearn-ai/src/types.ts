/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type EducationLevel =
  | 'child'        // Kid-style (8-12 yo, high analogies)
  | 'simplified'   // Simple english / high school
  | 'general'      // Regular adult (non-medical, clear & thorough)
  | 'senior'       // Patient, large clear fonts, memory aids
  | 'non-native';  // Simple vocabulary, avoids idioms, clear pacing

export type LearningStyle =
  | 'conversational' // Chat-based explanation
  | 'bullet'         // Highly structured tables & checkable points
  | 'analogy'        // Heavily uses everyday analogies (e.g. comparing heart to a water pump)
  | 'interactive';   // Q&A focused layout

export interface UserProfile {
  educationLevel: EducationLevel;
  learningStyle: LearningStyle;
  language: string; // 'en' | 'es' | 'fr' | 'hi' | 'zh' etc.
}

export interface ClinicalTerm {
  term: string;
  category: 'diagnosis' | 'anatomy' | 'pharmacy' | 'biomarker' | 'procedure' | 'other';
  definition: string;
  analogy?: string;
}

export interface SimplificationResult {
  plainSummary: string;
  originalJargonDetected: string[];
  keyTakeaways: string[];
  jargonGlossary: ClinicalTerm[];
  lifestyleAdvice: string[];
  preventativeMeasures: string[];
  prescribedItemsSimplified: {
    name: string;
    whatItIs: string;
    instructions: string;
    purpose: string;
    sideEffectsWarning: string;
    precautions: string[];
  }[];
  redFlags: string[]; // Critical warning signs to seek professional care immediately
  suggestedQuestions: string[];
  dietPlan?: {
    foodsToIncrease: string[];
    foodsToAvoid: string[];
    lifestyleSuggestions: string[];
  };
  diseaseDetail?: {
    name: string;
    clinicalName: string;
    description: string;
    dangerScore: number; // 0 to 100 representing general threat level
    severityText: string; // 'Low' | 'Moderate' | 'High' | 'Critical'
    severityReason: string;
    affectedOrgan: 'heart' | 'kidney' | 'lung' | 'brain' | 'liver' | 'stomach' | 'general';
    precautionaryMeasures: string[]; // General disease precautions
    diseaseStages: { stage: string; desc: string; dangerLevel: string; isActive: boolean }[];
    dangerFactors: { factorName: string; score: number; description: string }[];
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface HealthTwinProfile {
  age: number;
  pastReports: string[];
  medications: string[];
  healthRisks: string[];
}

export interface SavedReport {
  id: string;
  title: string;
  dateTime: string;
  originalText: string;
  fileType?: string;
  fileName?: string;
  profile: UserProfile;
  result: SimplificationResult;
}
