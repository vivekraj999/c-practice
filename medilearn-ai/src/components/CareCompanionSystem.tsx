import React, { useState, useEffect } from 'react';
import { SimplificationResult, UserProfile } from '../types';
import { 
  Bell, 
  Volume2, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Building2, 
  BadgeHelp, 
  Sparkles, 
  FileCheck, 
  ShieldCheck, 
  User, 
  Plus, 
  X, 
  Check, 
  PhoneCall,
  CalendarDays
} from 'lucide-react';

interface MedicineReminder {
  id: string;
  name: string;
  whatItIs: string;
  instructions: string;
  purpose: string;
  lastTaken?: string;
  isCustom?: boolean;
}

interface CareCompanionProps {
  result: SimplificationResult;
  profile: UserProfile;
}

// Mapped state and public hospitals in India
const STATE_HOSPITALS: Record<string, { city: string; hospitals: { name: string; dept: string; contact: string; address: string }[] }[]> = {
  "Delhi": [
    {
      city: "New Delhi",
      hospitals: [
        { name: "All India Institute of Medical Sciences (AIIMS)", dept: "Cardiology, Nephrology, Oncology", contact: "011-26588500", address: "Ansari Nagar, New Delhi" },
        { name: "Lok Nayak Jai Prakash Narayan Hospital", dept: "General Medicine, Pulmonary", contact: "011-23232400", address: "Near Delhi Gate, New Delhi" },
        { name: "Safdarjung Hospital", dept: "Cardiology, Neurology, Orthopedics", contact: "011-26707100", address: "Ansari Nagar East, New Delhi" }
      ]
    }
  ],
  "Maharashtra": [
    {
      city: "Mumbai",
      hospitals: [
        { name: "King Edward Memorial (KEM) Hospital", dept: "Cardiology, Neurology, Gastroenterology", contact: "022-24107000", address: "Acharya Donde Marg, Parel, Mumbai" },
        { name: "Tata Memorial Hospital", dept: "Oncology, Chemotherapy, Radiotherapy", contact: "022-24177000", address: "Dr. E, Borges Road, Parel, Mumbai" },
        { name: "JJ Group of Hospitals", dept: "Renal Transplant, Nephrology, Medicine", contact: "022-23735555", address: "J.J. Marg, Byculla, Mumbai" }
      ]
    },
    {
      city: "Pune",
      hospitals: [
        { name: "Sassoon General Hospital", dept: "Cardiothoracic Surgery, Dialysis, ICU", contact: "020-26128000", address: "Near Pune Railway Station, Pune" }
      ]
    }
  ],
  "West Bengal": [
    {
      city: "Kolkata",
      hospitals: [
        { name: "IPGMER and SSKM Hospital", dept: "Cardiology, Gastroenterology, Trauma", contact: "033-22041100", address: "244, AJC Bose Road, Kolkata" },
        { name: "NRS Medical College and Hospital", dept: "Nephrology, General Surgery", contact: "033-22860012", address: "138, AJC Bose Road, Sealdah, Kolkata" }
      ]
    }
  ],
  "Karnataka": [
    {
      city: "Bengaluru",
      hospitals: [
        { name: "Victoria Hospital (BMCRI)", dept: "Cardiovascular, Internal Medicine", contact: "080-26701150", address: "Fort Road, Near Kalasipalya, Bengaluru" },
        { name: "National Institute of Mental Health and Neurosciences (NIMHANS)", dept: "Neurology, Neurosurgery, Brain Health", contact: "080-26995000", address: "Hosur Road, Lakkasandra, Bengaluru" }
      ]
    }
  ],
  "Tamil Nadu": [
    {
      city: "Chennai",
      hospitals: [
        { name: "Rajiv Gandhi Government General Hospital", dept: "Cardiology, Hepatology, Kidney Diseases", contact: "044-25305000", address: "E.V.R. Periyar Salai, Park Town, Chennai" },
        { name: "Government Stanley Medical College", dept: "Gastroenterology, Hepatic Diseases", contact: "044-25281350", address: "Old Jail Road, Royapuram, Chennai" }
      ]
    }
  ]
};

// State-level healthcare co-schemes (Ayushman Bharat partners)
const STATE_SCHEMES: Record<string, { name: string; addedBenefit: string }> = {
  "Delhi": { name: "Delhi Arogya Kosh (DAK)", addedBenefit: "Provides financial assistance up to Rs. 5 Lakhs for critical illnesses and full diagnostic expense coverage at designated private centers if referred." },
  "Maharashtra": { name: "Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY)", addedBenefit: "Fully integrated with PM-JAY. Covers 996 secondary and tertiary medical/surgical procedures with financial limit up to Rs. 5 Lakhs per family per year on cashless basis." },
  "West Bengal": { name: "Swasthya Sathi Scheme", addedBenefit: "Provides basic health cover for secondary & tertiary care up to Rs. 5 Lakhs per annum per family, with card issued to female head of household." },
  "Karnataka": { name: "Ayushman Bharat - Arogya Karnataka (AB-ArK)", addedBenefit: "Sovereign co-branded health scheme. Free treatment of Specified Complex diseases for eligible families up to Rs. 5 Lakhs annually." },
  "Tamil Nadu": { name: "Chief Minister's Comprehensive Health Insurance Scheme (CMCHIS)", addedBenefit: "Co-sponsored with PM-JAY. Offers coverage up to Rs. 5 Lakhs per pocket with access to advanced medical procedures in empanelled public and private systems." }
};

// Instruction translators for Web Speech API Localized Reading
const TRANSLATE_DATABASE: Record<string, Record<string, string>> = {
  "Hindi": {
    "reminder": "दवा अनुस्मारक",
    "please_take": "कृपया अपनी दवा लें",
    "purpose_prefix": "यह दवा इसके लिए है",
    "instructions_prefix": "निर्देश",
    "take_care": "अपनी सेहत का ध्यान रखें।",
    "missed_warning": "चेतावनी! छूटी हुई खुराक चेतावनी सक्रिय है। कृपया दोहरा डोज़ न लें। तुरंत विवरण देखें।",
    "take_it": "लीजिए",
    "daily": "रोजाना",
    "once_daily": "दिन में एक बार",
    "twice_daily": "दिन में दो बार",
    "before_food": "भोजन से पहले",
    "after_food": "भोजन के बाद",
    "bedtime": "सोते समय"
  },
  "Marathi": {
    "reminder": "औषध स्मरणपत्र",
    "please_take": "कृपया तुमचे औषध घ्या",
    "purpose_prefix": "हे औषध याच्यासाठी आहे",
    "instructions_prefix": "सूचना",
    "take_care": "आपल्या आरोग्याची काळजी घ्या.",
    "missed_warning": "धोका! औषधाची डोस चुकल्याचा इशारा आहे. कृपया डबल डोस घेऊ नका. त्वरित माहिती पाहा.",
    "take_it": "घ्या",
    "daily": "रोज",
    "once_daily": "दिवसातून एकदा",
    "twice_daily": "दिवसातून दोनदा",
    "before_food": "जेवणापूर्वी",
    "after_food": "जेवणानंतर",
    "bedtime": "झोपण्यापूर्वी"
  },
  "Bengali": {
    "reminder": "ওষুধের অনুস্মারক",
    "please_take": "অনুগ্রহ করে আপনার ওষুধটি নিন",
    "purpose_prefix": "এই ওষুধটি দেওয়া হয়েছে এই কারণে",
    "instructions_prefix": "নির্দেশনা",
    "take_care": "আপনার শরীরের যত্ন নিন।",
    "missed_warning": "সতর্কতা! ওষুধের ডোজ বাদ পড়ার এলার্ট সক্রিয়। অনুগ্রহ করে দ্বিগুণ ডোজ নেবেন না। বিস্তারিত দেখুন।",
    "take_it": "নিন",
    "daily": "প্রতিদিন",
    "once_daily": "দিনে একবার",
    "twice_daily": "দিনে দুবার",
    "before_food": "খাবারের আগে",
    "after_food": "খাবারের পরে",
    "bedtime": "শোবার সময়"
  },
  "Tamil": {
    "reminder": "மருந்து நினைவூட்டல்",
    "please_take": "தயவுசெய்து உங்கள் மருந்தை உட்கொள்ளவும்",
    "purpose_prefix": "இந்த மருந்து இதற்காக வழங்கப்படுகிறது",
    "instructions_prefix": "அறிவுறுத்தல்கள்",
    "take_care": "உடம்பை நன்றாக பார்த்துக் கொள்ளுங்கள்.",
    "missed_warning": "எச்சரிக்கை! விடுபட்ட மருந்தின் அலர்ட். தயவுசெய்து இரட்டை டோஸ் சாப்பிட வேண்டாம். விவரங்களை பார்க்கவும்.",
    "take_it": "சாப்பிடவும்",
    "daily": "தினமும்",
    "once_daily": "ஒரு நாளைக்கு ஒரு முறை",
    "twice_daily": "ஒரு நாளைக்கு இரு முறை",
    "before_food": "உணவுக்கு முன்",
    "after_food": "உணவுக்கு பின்",
    "bedtime": "தூங்கும் முன்"
  }
};

export const CareCompanionSystem: React.FC<CareCompanionProps> = ({ result, profile }) => {
  const [activeTab, setActiveTab] = useState<'reminders' | 'schemes'>('reminders');
  
  // 1. Medicines State
  const [reminders, setReminders] = useState<MedicineReminder[]>([]);
  const [customMedName, setCustomMedName] = useState('');
  const [customMedWhat, setCustomMedWhat] = useState('');
  const [customMedInstructions, setCustomMedInstructions] = useState('');
  const [customMedPurpose, setCustomMedPurpose] = useState('');
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [notification, setNotification] = useState<{ text: string; type: 'success' | 'warning' } | null>(null);
  const [synthTextState, setSynthTextState] = useState<string | null>(null);
  
  // Local language selection for speech & displays (pre-sets from user profile or selectable)
  const [reminderLanguage, setReminderLanguage] = useState<string>(profile.language || 'English');

  // 2. Govt Schemes Profile Check State
  const [patientAge, setPatientAge] = useState<number>(profile.educationLevel === 'senior' ? 65 : 45);
  const [annualIncome, setAnnualIncome] = useState<number>(180000); // 1.8 Lakh default
  const [selectedState, setSelectedState] = useState<string>("Maharashtra");
  const [selectedCity, setSelectedCity] = useState<string>("Mumbai");
  const [isRural, setIsRural] = useState<boolean>(true);
  const [seccScanned, setSeccScanned] = useState<boolean>(true); // Socio-Economic Caste Census status

  // Populate reminders from the report diagnostic result
  useEffect(() => {
    if (result.prescribedItemsSimplified && result.prescribedItemsSimplified.length > 0) {
      const formatted = result.prescribedItemsSimplified.map((item, idx) => ({
        id: `report-med-${idx}`,
        name: item.name,
        whatItIs: item.whatItIs,
        instructions: item.instructions,
        purpose: item.purpose
      }));
      setReminders(formatted);
    } else {
      // Fallback fallback medicines if none parsed
      setReminders([
        {
          id: 'def-med-1',
          name: 'Atorvastatin (Lipitor)',
          whatItIs: 'Cholesterol-lowering medicine',
          instructions: 'Take 1 tablet (10mg) every night at bedtime',
          purpose: 'Manages cholesterol levels to protect your blood vessels'
        },
        {
          id: 'def-med-2',
          name: 'Metformin Hydrochloride',
          whatItIs: 'Blood glucose tuner',
          instructions: 'Take 1 tablet twice daily immediately after breakfast and dinner',
          purpose: 'Helps keep your insulin and blood sugars in safe ranges'
        }
      ]);
    }
  }, [result]);

  // Alert dismiss helper
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 8000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Voice synthesis speaker
  const triggerVoiceReminder = (med: MedicineReminder, forceLang?: string) => {
    const lang = forceLang || reminderLanguage || 'English';
    const hasSpeech = 'speechSynthesis' in window;
    
    let text = "";
    let speechLang = "en-US";

    if (lang === "Hindi") {
      const local = TRANSLATE_DATABASE["Hindi"];
      text = `${local.reminder}: ${med.name}, ${med.whatItIs || ""}। ${local.please_take}। ${local.instructions_prefix}: ${med.instructions}। ${local.purpose_prefix}: ${med.purpose}। ${local.take_care}`;
      speechLang = "hi-IN";
    } else if (lang === "Marathi") {
      const local = TRANSLATE_DATABASE["Marathi"];
      text = `${local.reminder}: ${med.name}, ${med.whatItIs || ""}। ${local.please_take}। ${local.instructions_prefix}: ${med.instructions}। ${local.purpose_prefix}: ${med.purpose}। ${local.take_care}`;
      speechLang = "mr-IN";
    } else if (lang === "Bengali") {
      const local = TRANSLATE_DATABASE["Bengali"];
      text = `${local.reminder}: ${med.name}, ${med.whatItIs || ""}। ${local.please_take}। ${local.instructions_prefix}: ${med.instructions}। ${local.purpose_prefix}: ${med.purpose}। ${local.take_care}`;
      speechLang = "bn-IN";
    } else if (lang === "Tamil") {
      const local = TRANSLATE_DATABASE["Tamil"];
      text = `${local.reminder}: ${med.name}, ${med.whatItIs || ""}। ${local.please_take}। ${local.instructions_prefix}: ${med.instructions}। ${local.purpose_prefix}: ${med.purpose}। ${local.take_care}`;
      speechLang = "ta-IN";
    } else {
      // Default English
      text = `Medicine Reminder: Please take your ${med.name}, which is ${med.whatItIs || ""}. Instruction: ${med.instructions}. Purpose: ${med.purpose}. Please take care of your health.`;
      speechLang = "en-US";
    }

    setSynthTextState(text);

    if (hasSpeech) {
      window.speechSynthesis.cancel(); // Stop active voices
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speechLang;
      utterance.rate = 0.9; // speak slightly slower for health-literacy
      
      // Attempt to find vocal matches
      const voices = window.speechSynthesis.getVoices();
      const targetVoice = voices.find(v => v.lang.startsWith(speechLang.split('-')[0]));
      if (targetVoice) {
        utterance.voice = targetVoice;
      }
      
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn("Speech Synthesis is not supported in this frame environment.");
    }
  };

  const handleSimulateTaken = (med: MedicineReminder) => {
    const updated = reminders.map(r => {
      if (r.id === med.id) {
        return { ...r, lastTaken: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      }
      return r;
    });
    setReminders(updated);
    setNotification({
      text: `Successfully logged: ${med.name} was marked as TAKEN at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Keep up the consistent schedule!`,
      type: 'success'
    });
  };

  const handleSimulateMissed = (med: MedicineReminder) => {
    // Generate text speech of warning alert
    const isLocalLang = ["Hindi", "Marathi", "Bengali", "Tamil"].includes(reminderLanguage);
    let alertMsg = "";
    let speechLang = "en-US";

    if (reminderLanguage === "Hindi") {
      alertMsg = TRANSLATE_DATABASE["Hindi"].missed_warning;
      speechLang = "hi-IN";
    } else if (reminderLanguage === "Marathi") {
      alertMsg = TRANSLATE_DATABASE["Marathi"].missed_warning;
      speechLang = "mr-IN";
    } else if (reminderLanguage === "Bengali") {
      alertMsg = TRANSLATE_DATABASE["Bengali"].missed_warning;
      speechLang = "bn-IN";
    } else if (reminderLanguage === "Tamil") {
      alertMsg = TRANSLATE_DATABASE["Tamil"].missed_warning;
      speechLang = "ta-IN";
    } else {
      alertMsg = `Missed-Dose Alert for ${med.name}! Clinical Safety Guideline: If you miss a dose of ${med.name}, take it as soon as you remember. However, if it is almost time for your next scheduled dose, skip the missed one. Do NOT double-dose to compensate.`;
      speechLang = "en-US";
    }

    setNotification({
      text: `MISSED-DOSE ALERT: You missed your scheduled intake of ${med.name}! Guideline: Take as soon as possible, but if it's near your next dose, SKIP IT. NEVER double-dose.`,
      type: 'warning'
    });

    setSynthTextState(alertMsg);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(alertMsg);
      utterance.lang = speechLang;
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleAddCustomMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customMedName.trim() || !customMedInstructions.trim()) return;

    const newMed: MedicineReminder = {
      id: `custom-med-${Math.random().toString(36).substring(5)}`,
      name: customMedName,
      whatItIs: customMedWhat || 'Custom Scheduled Medicine',
      instructions: customMedInstructions,
      purpose: customMedPurpose || 'Auxiliary Health Treatment',
      isCustom: true
    };

    setReminders([...reminders, newMed]);
    setCustomMedName('');
    setCustomMedWhat('');
    setCustomMedInstructions('');
    setCustomMedPurpose('');
    setShowAddCustom(false);
    
    setNotification({
      text: `Custom reminder for ${newMed.name} successfully registered. Voice synthesis ready!`,
      type: 'success'
    });
  };

  const deleteReminder = (id: string) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  // Indian Government Schemes Recommendation Analyzer Logics
  // 1. Ayushman Bharat (PM-JAY) Eligibility Criteria:
  // - Families below poverty line, households with SECC traits, or verified annual income < Rs. 2.5 Lakhs
  // - Critical diagnostic findings (heart conditions, kidney failure, cancers, surgical processes) make treatment coverage highly relevant.
  const checkAyushmanEligibility = () => {
    const isLowerIncome = annualIncome <= 250000;
    const isVulnerableAge = patientAge >= 60 || patientAge <= 12;
    
    if (seccScanned) {
      return {
        status: "Highly Eligible",
        color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
        reason: "Patient has a flagged SECC socio-economic registry profile. Entitled to full cashless treatment coverage up to Rs. 5 Lakhs.",
        canAvail: true
      };
    } else if (isLowerIncome) {
      return {
        status: "Eligible (Low Income category)",
        color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
        reason: "Patient family income is within state threshold card criteria (< Rs. 2.5 Lakhs). Certificate required.",
        canAvail: true
      };
    } else if (annualIncome <= 500000) {
      return {
        status: "Eligible for Co-Sponsored Schemes",
        color: "text-amber-400 bg-amber-500/10 border-amber-500/25",
        reason: "Eligible for State co-branded policies (like Maharashtra MJPJAY or Swasthya Sathi with premium co-pay).",
        canAvail: true
      };
    } else {
      return {
        status: "Limited Public Benefit Eligibility",
        color: "text-rose-400 bg-rose-500/10 border-rose-500/25",
        reason: "Verified income exceeds Rs. 5 Lakhs. Can access subsidized therapies at empaneled Government medical colleges directly, but PM-JAY card covers are capped.",
        canAvail: false
      };
    }
  };

  const currentEligibility = checkAyushmanEligibility();

  // Custom disease benefits based on the active report diagnostics!
  const getCustomizedDiseaseBenefits = () => {
    const plainText = result.plainSummary.toLowerCase() + " " + (result.diseaseDetail?.name || "").toLowerCase();
    
    if (plainText.includes('heart') || plainText.includes('cardiac') || plainText.includes('myocardial')) {
      return {
        diseaseName: "Cardiovascular Conditions",
        packages: [
          "Coronary Artery Bypass Grafting (CABG) - Fully free under PM-JAY package code SG015.",
          "Angioplasty with single/multiple stents covered up to Rs. 1.2 Lakh limits.",
          "Continuous heart biomarker diagnostics and outpatient cardiologist checks gratis."
        ],
        specialistAdvise: "Avail priority cardiology bed allotment at regional central government colleges."
      };
    } else if (plainText.includes('kidney') || plainText.includes('renal') || plainText.includes('gfr')) {
      return {
        diseaseName: "Renal / Kidney Disease",
        packages: [
          "Maintenance Hemodialysis (Package Code SN025) which is 100% cashless at all Government and empanelled private centers.",
          "AV Fistula surgical construction covered for dialysis preparation.",
          "Renal Transplant surgery package value covered up to Rs. 3 Lakhs under tertiary care allocation."
        ],
        specialistAdvise: "Regular dialysis sessions can be scheduled recurrently using the digital PM-JAY portal."
      };
    } else if (plainText.includes('cancer') || plainText.includes('tumor') || plainText.includes('oncology')) {
      return {
        diseaseName: "Oncology / Cancer Diagnostics",
        packages: [
          "Multi-cycle chemotherapy schedules and targeted molecular therapies.",
          "Onco-surgery and radiation therapy packages under PM-JAY scheme codes MO012.",
          "Palliative inpatient support and critical pain-management medication cover."
        ],
        specialistAdvise: "You qualify for free medicine distributions at Tata Memorial network or AIIMS directly."
      };
    } else if (plainText.includes('lung') || plainText.includes('pulmonary') || plainText.includes('respiratory')) {
      return {
        diseaseName: "Severe Pulmonary / Respiratory Illness",
        packages: [
          "Cashless inpatient management for acute respiratory distress, severe pneumonia, and asthma flare-ups.",
          "Subsidized oxygen-concentrator and pulmonary rehabilitation systems distribution.",
          "Diagnostic spirometry, high-res CT scans, and sputum checkups covered."
        ],
        specialistAdvise: "Primary health centers (PHC) provide free tuberculosis, COPD, and asthma inhalers."
      };
    } else {
      return {
        diseaseName: "Secondary Medical / Surgical Assessment",
        packages: [
          "General Medicine intensive care stay covered on cashless scale (Rs. 2,000 per day allowance).",
          "Advanced diagnostic imaging (MRI/CT scans) fully covered under general referral packages.",
          "Post-acute physician care tracking including gratis medications up to 15 days following discharge."
        ],
        specialistAdvise: "Take your active report to any District Government Hospital superintendent office to apply cashless pre-auth."
      };
    }
  };

  const diseaseBenefits = getCustomizedDiseaseBenefits();
  const stateHospitalsData = STATE_HOSPITALS[selectedState]?.find(c => c.city === selectedCity) || STATE_HOSPITALS[selectedState]?.[0] || null;

  return (
    <div id="care-companion-vault" className="immersive-card rounded-2xl border border-brand-500/20 shadow-[0_0_25px_rgba(255,95,31,0.04)] overflow-hidden">
      
      {/* Top Banner Accent */}
      <div className="bg-gradient-to-r from-brand-900/60 via-brand-950/80 to-slate-950 px-6 py-4 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-brand-500/20 text-brand-400 p-2.5 rounded-xl border border-brand-500/30">
            <Bell className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-white uppercase tracking-tight">Active Care Companion Vault</h3>
              <span className="text-[9px] bg-red-500/20 text-red-400 border border-red-500/40 px-1.5 py-0.5 rounded font-black animate-pulse">Patient Safety Hub</span>
            </div>
            <p className="text-[10px] text-gray-300 font-medium">Empowering compliance with medication routines and local government benefits.</p>
          </div>
        </div>

        {/* Action Toggle Switch */}
        <div className="flex bg-black/45 p-1 rounded-xl border border-white/10 shrink-0">
          <button
            onClick={() => setActiveTab('reminders')}
            className={`px-4 py-1.5 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'reminders'
                ? 'bg-brand-500 text-white shadow-xs'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Reminders Engine
          </button>
          <button
            onClick={() => setActiveTab('schemes')}
            className={`px-4 py-1.5 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'schemes'
                ? 'bg-brand-500 text-white shadow-xs'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Govt Scheme Recommender
          </button>
        </div>
      </div>

      {/* Real-time Notifications & Toast Panel */}
      {notification && (
        <div className={`px-6 py-3.5 flex items-start gap-2.5 text-xs transition-all ${
          notification.type === 'success' 
            ? 'bg-emerald-950/60 border-b border-emerald-500/30 text-emerald-100' 
            : 'bg-red-950/60 border-b border-red-500/30 text-red-100'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5 animate-pulse" />
          )}
          <div className="flex-1">
            <span className="font-extrabold uppercase tracking-wider block text-[10px]">
              {notification.type === 'success' ? 'Intake Registered' : '⚠️ Immediate Safety Action Alert!'}
            </span>
            <p className="mt-0.5 leading-relaxed text-gray-200">{notification.text}</p>
          </div>
          <button onClick={() => setNotification(null)} className="text-gray-400 hover:text-white cursor-pointer p-0.5">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Speak Prompt Debug Text Panel (So user knows what was synthesized even if audio config differs) */}
      {synthTextState && (
        <div className="bg-slate-950/90 border-b border-white/5 px-6 py-2 flex items-center gap-2">
          <span className="text-[9px] uppercase font-black text-brand-400 tracking-widest shrink-0">🔊 Speaking Transcript:</span>
          <span className="text-[10px] text-gray-300 font-mono truncate italic select-all">"{synthTextState}"</span>
          <button onClick={() => setSynthTextState(null)} className="text-gray-500 hover:text-white ml-auto text-[9px]">Clear [x]</button>
        </div>
      )}

      {/* TAB CONTAINER 1: REMINDERS HUD */}
      {activeTab === 'reminders' && (
        <div className="p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-white/5 gap-4">
            <div>
              <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-brand-500" />
                Active Medicine Alarms & Local Voice Reminders
              </h4>
              <p className="text-[11px] text-gray-300 mt-0.5">
                Simulate dosage intakes, listen to translated voice instructions, and configure alerts for your household.
              </p>
            </div>

            {/* Language Picker for Reminder */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-gray-400">Audio Language:</span>
              <select
                value={reminderLanguage}
                onChange={(e) => setReminderLanguage(e.target.value)}
                className="bg-black/55 border border-white/10 rounded-lg text-xs px-3 py-1.5 focus:ring-1 focus:ring-brand-500 focus:outline-none font-bold text-white cursor-pointer"
              >
                <option value="English">English (United States)</option>
                <option value="Hindi">हिन्दी (Hindi)</option>
                <option value="Marathi">मराठी (Marathi)</option>
                <option value="Bengali">বাংলা (Bengali)</option>
                <option value="Tamil">தமிழ் (Tamil)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reminders.map((med) => (
              <div 
                key={med.id} 
                className={`p-4 bg-black/40 border rounded-xl flex flex-col justify-between space-y-4 hover:border-brand-500/25 transition-all relative ${
                  med.lastTaken ? 'border-emerald-500/30 bg-emerald-950/5' : 'border-white/5'
                }`}
              >
                {/* Custom Label Indicator */}
                {med.isCustom && (
                  <span className="absolute top-2 right-2 text-[8px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-300 border border-brand-500/20">
                    User Customized
                  </span>
                )}

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white block">{med.name}</span>
                    {med.lastTaken && (
                      <span className="text-[8px] uppercase font-extrabold bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                        <Check className="w-2.5 h-2.5 text-emerald-400" />
                        Taken at {med.lastTaken}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-brand-400 font-semibold block">{med.whatItIs}</span>
                  <p className="text-[11px] text-gray-200 bg-black/45 p-2 rounded-lg border border-white/5 font-mono">
                    ⏰ {med.instructions}
                  </p>
                  <p className="text-[10px] text-gray-400 italic">Target: {med.purpose}</p>
                </div>

                <div className="pt-2 border-t border-white/5 grid grid-cols-3 gap-2">
                  <button
                    onClick={() => triggerVoiceReminder(med)}
                    className="p-1 px-2.5 bg-brand-500/10 hover:bg-brand-500/20 border border-brand-500/25 rounded-lg text-[10px] font-black text-brand-300 flex items-center justify-center gap-1 cursor-pointer transition-all"
                    title={`Speak directions in ${reminderLanguage}`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Speak</span>
                  </button>

                  <button
                    onClick={() => handleSimulateTaken(med)}
                    className="p-1 px-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 rounded-lg text-[10px] font-black text-emerald-300 flex items-center justify-center gap-1 cursor-pointer transition-all"
                    title="Mark active dose as complied"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Log Taken</span>
                  </button>

                  <button
                    onClick={() => handleSimulateMissed(med)}
                    className="p-1 px-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 rounded-lg text-[10px] font-black text-red-300 flex items-center justify-center gap-1 cursor-pointer transition-all"
                    title="Simulate missing this routine time"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Missed Alert</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* ADD CUSTOM DOSE FORM TRIGGER BUTTON */}
          {!showAddCustom ? (
            <button
              onClick={() => setShowAddCustom(true)}
              className="w-full py-3 bg-white/5 hover:bg-white/10 border border-dashed border-white/10 rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all text-gray-300 hover:text-white"
            >
              <Plus className="w-4 h-4 text-brand-500" />
              Add Custom Medication Alarm & Routine Reminder
            </button>
          ) : (
            <form onSubmit={handleAddCustomMedicine} className="bg-black/35 rounded-xl p-5 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-black text-white flex items-center gap-1">
                  <Clock className="w-4 h-4 text-brand-500 animate-spin" />
                  Register New Medication Reminder Schedule
                </span>
                <button 
                  type="button" 
                  onClick={() => setShowAddCustom(false)}
                  className="text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Medicine Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Paracetamol 650mg, Insulin Glargine"
                    value={customMedName}
                    onChange={(e) => setCustomMedName(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Biological Purpose (What it is)</label>
                  <input
                    type="text"
                    placeholder="e.g. Pain reliever, Long-acting background insulin"
                    value={customMedWhat}
                    onChange={(e) => setCustomMedWhat(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Clock Intake Schedule *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Take 1 tablet daily in morning after food, 3 times daily"
                    value={customMedInstructions}
                    onChange={(e) => setCustomMedInstructions(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Clinical Target (Purpose)</label>
                  <input
                    type="text"
                    placeholder="e.g. Relief of body ache, Controls sugar levels through the night"
                    value={customMedPurpose}
                    onChange={(e) => setCustomMedPurpose(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCustom(false)}
                  className="bg-white/5 hover:bg-white/10 border border-white/5 text-gray-300 text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-brand-500 hover:bg-brand-600 text-white text-xs font-black px-4 py-2 rounded-lg cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Save Dose Schedule
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB CONTAINER 2: GOVERNMENT HEALTH SCHEMES */}
      {activeTab === 'schemes' && (
        <div className="p-6 space-y-6">
          <div className="pb-4 border-b border-white/5">
            <h4 className="text-xs font-black text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Empanelled Indian Government Healthcare Schemes Recommender
            </h4>
            <p className="text-[11px] text-gray-300 mt-0.5">
              Dynamic assessment of eligibility criteria for schemes based on patient statistics, diagnoses, state limits, and empanelled hospital registries.
            </p>
          </div>

          {/* Quick Demographics Profile Scanner Input */}
          <div className="bg-black/35 rounded-xl p-4.5 border border-white/5 space-y-4">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-black text-brand-400">
              <User className="w-3.5 h-3.5" />
              Step 1: Socio-Economic Profile Information Input
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase">Patient Age</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={120}
                  value={patientAge}
                  onChange={(e) => setPatientAge(parseInt(e.target.value) || 45)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase">Annual Family Income (INR)</label>
                <input
                  type="number"
                  required
                  step={10000}
                  value={annualIncome}
                  onChange={(e) => setAnnualIncome(parseInt(e.target.value) || 0)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <span className="text-[9px] text-gray-400 block mt-0.5">
                  Rs. {(annualIncome / 100000).toFixed(2)} Lakhs Per Year
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase">Indian State</label>
                <select
                  value={selectedState}
                  onChange={(e) => {
                    const st = e.target.value;
                    setSelectedState(st);
                    // Match default city
                    if (st === "Delhi") setSelectedCity("New Delhi");
                    if (st === "Maharashtra") setSelectedCity("Mumbai");
                    if (st === "West Bengal") setSelectedCity("Kolkata");
                    if (st === "Karnataka") setSelectedCity("Bengaluru");
                    if (st === "Tamil Nadu") setSelectedCity("Chennai");
                  }}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
                >
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Delhi">Delhi</option>
                  <option value="West Bengal">West Bengal</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase">District / City</label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
                >
                  {selectedState === "Maharashtra" && (
                    <>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Pune">Pune</option>
                    </>
                  )}
                  {selectedState === "Delhi" && <option value="New Delhi">New Delhi</option>}
                  {selectedState === "West Bengal" && <option value="Kolkata">Kolkata</option>}
                  {selectedState === "Karnataka" && <option value="Bengaluru">Bengaluru</option>}
                  {selectedState === "Tamil Nadu" && <option value="Chennai">Chennai</option>}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-300">
                <input
                  type="checkbox"
                  checked={seccScanned}
                  onChange={(e) => setSeccScanned(e.target.checked)}
                  className="accent-brand-500 w-4 h-4 rounded border-white/10"
                />
                Household registered under SECC (Socio-Economic Caste Census list)
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-300">
                <input
                  type="checkbox"
                  checked={isRural}
                  onChange={(e) => setIsRural(e.target.checked)}
                  className="accent-brand-500 w-4 h-4 rounded border-white/10"
                />
                Rural / Semi-urban village residency
              </label>
            </div>
          </div>

          {/* DYNAMIC RESULTS BLOCKS */}
          <div className="space-y-4">
            
            {/* COLUMN 1: AB PM-JAY Eligibility status */}
            <div className={`p-5 rounded-2xl border ${currentEligibility.color} space-y-3 relative overflow-hidden`}>
              <div className="absolute right-0 bottom-0 opacity-10 font-bold text-4xl select-none select-all font-mono">
                PM-JAY
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="text-xs font-black uppercase tracking-wider text-gray-200">
                  Ayushman Bharat Eligibility Status
                </span>
              </div>
              <div className="text-lg font-black text-white">{currentEligibility.status}</div>
              <p className="text-xs text-gray-250 leading-relaxed max-w-2xl font-medium">{currentEligibility.reason}</p>

              {/* Cover Card Details */}
              <div className="mt-3 pt-3.5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="bg-black/35 p-2 rounded-lg border border-white/5 space-y-1">
                  <span className="text-[9px] uppercase font-bold text-gray-400 block">Annual Ceiling</span>
                  <span className="font-extrabold text-white">Rs. 5,00,000</span>
                  <span className="text-[8px] text-emerald-400 block font-semibold leading-none">Free Cashless Cover</span>
                </div>
                <div className="bg-black/35 p-2 rounded-lg border border-white/5 space-y-1">
                  <span className="text-[9px] uppercase font-bold text-gray-400 block font-semibold">Scale</span>
                  <span className="font-extrabold text-white">All India Universal</span>
                  <span className="text-[8px] text-gray-400 block font-semibold leading-none">Empanelled network access</span>
                </div>
                <div className="bg-black/35 p-2 rounded-lg border border-white/5 space-y-1">
                  <span className="text-[9px] uppercase font-bold text-gray-400 block">Family Cap</span>
                  <span className="font-extrabold text-white">No Limit on Unit Size</span>
                  <span className="text-[8px] text-gray-400 block font-semibold leading-none">Covers all household</span>
                </div>
              </div>
            </div>

            {/* State integrated co-schemes details box */}
            {STATE_SCHEMES[selectedState] && (
              <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-4 flex gap-3.5 items-start">
                <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-400 shrink-0 border border-indigo-500/20">
                  <Sparkles className="w-4 h-4 animate-spin-slow" />
                </div>
                <div className="space-y-1">
                  <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                    Co-Sponsored State Scheme: <span className="text-indigo-300 underline font-extrabold">{STATE_SCHEMES[selectedState].name}</span>
                  </h5>
                  <p className="text-xs text-gray-300 leading-relaxed font-semibold">
                    {STATE_SCHEMES[selectedState].addedBenefit} This works directly with the Central PM-JAY registration scheme.
                  </p>
                </div>
              </div>
            )}

            {/* Custom Benefits Recommendations based on patient diagnosis! */}
            <div className="bg-black/30 border border-white/5 p-5 rounded-2xl space-y-3.5">
              <h5 className="text-xs font-black text-white flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-brand-500" />
                Benefit Details & Packages custom-matched for your diagnosed {diseaseBenefits.diseaseName}
              </h5>
              <p className="text-[11px] text-gray-300">
                Under the National Health Benefit Codebook, the following packages covers your current clinical condition:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {diseaseBenefits.packages.map((pkg, pIdx) => (
                  <div key={pIdx} className="bg-brand-500/5 border border-white/5 p-3 rounded-lg flex items-start gap-2">
                    <span className="text-brand-500 font-extrabold text-xs shrink-0 select-none font-black animate-pulse">•</span>
                    <p className="text-xs text-gray-200 leading-normal font-medium">{pkg}</p>
                  </div>
                ))}
              </div>

              <div className="bg-brand-950/45 p-3 rounded-xl border border-brand-500/25 flex items-center gap-2 text-xs">
                <BadgeHelp className="w-4.5 h-4.5 text-brand-400 shrink-0" />
                <span className="text-gray-200 font-semibold italic"><strong>Guidance Tip:</strong> {diseaseBenefits.specialistAdvise}</span>
              </div>
            </div>

            {/* State specialty hospital locator listings */}
            <div className="bg-black/30 border border-white/5 p-5 rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-3">
                <div>
                  <h5 className="text-xs font-black text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-red-500 animate-pulse" />
                    Nearby Empanelled Government Hospitals in {selectedCity} ({selectedState})
                  </h5>
                  <p className="text-[11px] text-gray-300 mt-0.5">
                    Recommended government institutions offering cashless services under the schemes.
                  </p>
                </div>
                <span className="text-[9px] uppercase font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded font-black">
                  PM-JAY Empanelled
                </span>
              </div>

              {stateHospitalsData ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {stateHospitalsData.hospitals.map((hospital, hIdx) => (
                    <div key={hIdx} className="p-4 bg-black/45 border border-white/10 rounded-xl space-y-3 hover:border-brand-500/20 transition-all flex flex-col justify-between">
                      <div className="space-y-1">
                        <h6 className="text-xs font-extrabold text-white">{hospital.name}</h6>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] uppercase font-bold text-gray-400">Main Specialization:</span>
                          <span className="text-[10px] text-brand-300 font-bold">{hospital.dept}</span>
                        </div>
                        <p className="text-[11px] text-gray-400 font-medium leading-relaxed">
                          📍 {hospital.address}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-brand-400">
                        <span className="text-[9px] uppercase font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          Cashless Ward available
                        </span>
                        <a 
                          href={`tel:${hospital.contact}`}
                          className="flex items-center gap-1 hover:underline text-[10px] bg-brand-500/10 hover:bg-brand-500/20 font-bold px-2 py-1 rounded"
                        >
                          <PhoneCall className="w-3 h-3" />
                          {hospital.contact}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-gray-400 leading-normal bg-black/25 rounded-xl border border-dashed border-white/10">
                  No public empanelled listings registered in our offline database matching City: "{selectedCity}". Please use the PM-JAY website to consult secondary and tertiary clinical maps in your district.
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* Safety Legal Warning Disclaimer */}
      <div className="bg-black/55 px-6 py-4.5 border-t border-white/10 flex items-start gap-2.5 text-[10px] text-gray-300 leading-relaxed font-medium">
        <ShieldCheck className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
        <p>
          MediLearn Care Engine is a diagnostic education aid. Reminders and simulated alarms do not substitute active healthcare consultation or professional prescription routines. Scheme eligibility is estimated according to state databases and must be verified by hospital PM-JAY kiosk managers before active pre-auth request registration.
        </p>
      </div>

    </div>
  );
};
