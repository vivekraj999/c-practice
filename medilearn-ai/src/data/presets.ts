/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PresetReport {
  id: string;
  title: string;
  type: 'diagnosis' | 'prescription' | 'lab';
  description: string;
  content: string;
}

export const PRESET_REPORTS: PresetReport[] = [
  {
    id: 'lab-renal-metabolic',
    title: 'Comprehensive Lab Diagnosis (Kidney & Liver Panel)',
    type: 'lab',
    description: 'A standard blood test showing elevated potassium, creatinine, hepatic enzymes, and mild anemia.',
    content: `PATIENT ACCESS PORTAL - OUTPATIENT LABS
PATIENT ID: #984210-A
ORDERING CLINICIAN: Dr. Sarah Vance, MD FACP
DATE: October 14, 2025

LABORATORY LOG: BLOOD CHEMISTRY PATHOLOGY
--------------------------------------------------
Test Name                    Result       Ref. Range      Status
--------------------------------------------------
Serum Sodium                 138 mEq/L    (135-145)       Normal
Serum Potassium              5.8 mEq/L    (3.5-5.1)       HIGH (Hyperkalemia)
Blood Urea Nitrogen (BUN)    31 mg/dL     (7-20)          HIGH
Serum Creatinine             2.1 mg/dL     (0.6-1.2)       ERRATIC HIGH (eGFR: 42 mL/min/1.73m²)
Aspartate Aminotransferase    78 U/L       (8-48)          HIGH (Elevated AST)
Alanine Aminotransferase     92 U/L       (7-55)          HIGH (Elevated ALT)
Hemoglobin                   10.5 g/dL    (12.0-16.0)     LOW (Microcytic Anemia suspected)
Hematocrit                   32%          (37-48)         LOW

IMPRESSION/NOTES:
Lab chemistry highlights clear moderate renal impairment (Stage 3 CKD eGFR category) in tandem with acute mild hyperkalemia. Transaminase elevation suggests hepatocellular inflammation or hepatic congestion. Microcytic indices correlate with anemia of chronic disease or secondary iron deficiency. Follow up ASAP.
`
  },
  {
    id: 'mri-cardiology',
    title: 'Cardiovascular Echocardiogram MRI Report',
    type: 'diagnosis',
    description: 'An echocardiography scan report showing septal hypertrophy, leaky valve, and mild heart dysfunction.',
    content: `METROPOLITAN CARDIOLOGY ASSOCIATES
NON-INVASIVE IMAGING LAB: TRANSTHORACIC ECHOCARDIOGRAPHY
DATE OF EXAM: November 2, 2025
REFERRED BY: Dr. Julian Martinez, MD FACC

FINDINGS:
1. Left Ventricle: Significant concentric myocardial concentric hypertrophy localized predominantly to the septum (Interventricular septal thickness: 1.6 cm). Mild diastolic left ventricular relaxation dysfunction (Grade II). Left ventricular end-systolic volume is within physiological parameters. Ejection Fraction (EF): estimated at 46% (representing mild-to-moderate systolic impairment).
2. Valves: Moderate mitral regurgitation is observed during ventricular systole originating from mild myxomatous valvular leaflet prolapse. Trace tricuspid insufficiency is noted. Pulmonary arterial systolic pressure is estimated at 32 mmHg (borderline high resistance).
3. Atria: Left atrial enlargement noted (LAVi: 42 mL/m²).

CONCLUSION:
Diastolic dysfunction with concentric septal hypertrophy (HCM phenotype vs. hypertensive cardiomyopathy). Mitral valvular regurgitation (Grade II) secondary to leaflet laxity. Mild systolic ejection impairment. Follow up to initiate ACE inhibitors/Beta-blockers and monitor for cardiac dysrhythmias.
`
  },
  {
    id: 'rx-abbreviations',
    title: 'Complex Multi-Drug Prescription (Sig Codes)',
    type: 'prescription',
    description: 'A medical sheet filled with cryptic clinical Latin abbreviations and complex dosage schemes.',
    content: `CLARK COUNTY HEALTH GROUP
PATIENT: ELEANOR RUMPF (AGE 72)
Rx REF #55219-09

PRESCRIPTIONS REGISTERED:

1. METFORMIN HCL ER 1000mg
   Sig: 1 tab PO BID AC c/ O.J.
   Qty: 60 tabs (Refills: 3)

2. LISINOPRIL 10mg
   Sig: 1 tab PO QD QAM. Hold if SBP < 100 mmHg.
   Qty: 30 tabs (Refills: 5)

3. ATORVASTATIN CALCIUM 40mg
   Sig: 1 tab PO HS. Avoid Citrus grandis ingestion.
   Qty: 30 tabs (Refills: 11)

4. NITROGLYCERIN 0.4mg SL
   Sig: 1 tab SL q5min PRN for severe substernal chest discomfort. Max 3 doses. Call EMS if symptomatic relief not attained post-dose 1.
   Qty: 25 tabs
`
  }
];
