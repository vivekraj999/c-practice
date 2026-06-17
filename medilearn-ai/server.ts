/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up larger limits in case of image prescriptions
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Lazy initializer for Gemini client as instructed to avoid startup crash if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Using fallback mock mode or will fail at request time.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY_IF_MISSING",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Helper function to call Gemini with automatic retries and model fallbacks
async function generateContentWithRetry(params: {
  contents: any;
  config?: any;
}): Promise<any> {
  const modelsToTry = ["gemini-2.5-flash", "gemini-1.5-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"];
  const maxRetries = 1; // Retry at most once per model before quickly falling back to the next model to preserve speed
  let lastError: any = null;

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        console.log(`[Gemini API] Querying model: ${model} | Attempt: ${attempt + 1}/${maxRetries + 1}`);
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });
        
        if (response && response.text) {
          console.log(`[Gemini API] Success with model: ${model}`);
          return response;
        }
        
        throw new Error("Received empty or malformed response from the model.");
      } catch (error: any) {
        lastError = error;
        
        // Robustly stringify/check the error structure to avoid masking with "[object Object]"
        let errorStringified = "";
        try {
          errorStringified = error && typeof error === "object" ? JSON.stringify(error) : String(error);
        } catch (_) {
          errorStringified = String(error);
        }

        const explicitMessage = error?.message || (error?.error?.message) || "";
        const errorMessage = `${explicitMessage} ${errorStringified}`.toLowerCase();
        const status = String(error?.status || error?.error?.status || "").toUpperCase();
        const code = Number(error?.code || error?.error?.code || error?.status || 0);
        
        console.warn(`[Gemini API] Failed on ${model} (Attempt ${attempt + 1}):`, explicitMessage || errorStringified);
        
        // Identify common retryable/transient issues (503, 500, 429, High demand, service unavailable)
        const isRetryable = 
          errorMessage.includes("503") || 
          errorMessage.includes("500") ||
          errorMessage.includes("unavailable") || 
          errorMessage.includes("high demand") || 
          errorMessage.includes("temporary") ||
          errorMessage.includes("429") || 
          errorMessage.includes("limit") ||
          errorMessage.includes("resource_exhausted") ||
          status.includes("UNAVAILABLE") ||
          status.includes("RESOURCE_EXHAUSTED") ||
          code === 503 ||
          code === 500 ||
          code === 429;
          
        if (isRetryable && attempt < maxRetries) {
          // Low delay jitter for fast response, then fallback if it persists
          const delay = 600 + Math.random() * 400;
          console.log(`[Gemini API] Transient error identified. Retrying in ${Math.round(delay)}ms before switching model...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }
        
        // If we hit a non-retryable error, or we exhausted all retries for this model, fallback to the next model
        console.warn(`[Gemini API] Switching to alternative model due to persistent failure or non-retryable error on ${model}.`);
        break;
      }
    }
  }
  
  throw lastError || new Error("Failed to generate content with all standard models.");
}

// 1. API Endpoint: Explain medical document adaptively
app.post("/api/explain", async (req, res) => {
  try {
    const { text, imageData, imageMimeType, educationLevel, learningStyle, language } = req.body;
    
    if (!text && !imageData) {
      res.status(400).json({ error: "Missing medical diagnostic text or image data." });
      return;
    }

    const ai = getGeminiClient();

    // Prepare content parts
    const parts: any[] = [];

    if (imageData && imageMimeType) {
      // Remove data URL prefix if present e.g. "data:image/png;base64,..."
      const base64Data = imageData.includes(",") ? imageData.split(",")[1] : imageData;
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: base64Data
        }
      });
    }

    if (text) {
      parts.push({
        text: `Medical document text:\n"""\n${text}\n"""`
      });
    }

    // Direct instructions based on educational level
    const educationInstruction = {
      child: "Translate into language that an 8 to 12 year old kid would easily understand. Use very fun, gentle, and imaginative analogies. Avoid any frightening medical or clinical jargon.",
      simplified: "Translate into high-school level terms. Keep sentences short, avoid complex Latin abbreviations, and simplify medical terminology but maintain educational completeness.",
      general: "Translate into terms for a standard adult patient who has no formal medical background. Make the tone highly professional, precise, warm, and highly informative.",
      senior: "Explain in a very warm, patient, and senior-friendly manner. Highlight immediate action items, clear instructions, schedules for any tablets, and clear daily checkups. Keep it comforting, avoid heavy alarmist styles.",
      "non-native": "Explain using simple vocabulary. Avoid idioms, metaphors, or heavy slang. Maintain clear, structured, and easy-to-digest short phrases."
    }[educationLevel as string] || "Translate into terms for a standard adult patient.";

    // Direct instructions based on learning style
    const styleInstruction = {
      conversational: "Draft in a very friendly, companion-like tone. Make the explanations flow like a supportive doctor is chatting one-on-one with the patient.",
      bullet: "Organize the outputs in highly structured bulleted formats. Focus on clear checkboxes, headers, neat tables, or lists of core information.",
      analogy: "Construct the core explanations by heavily prioritizing vivid everyday comparisons (e.g. explaining high creatinine like a clogged kitchen filter, or the heart like a home water pump, or blood vessels like gardening hose pipes).",
      interactive: "Construct explanations to provoke questions, including thought-provoking check-in prompts, enabling the patient to reflect on their safety checkups."
    }[learningStyle as string] || "Draft in a highly readable format.";

    const systemInstruction = `You are MediLearn AI, a kind and deeply knowledgeable educational clinical assistant.
Your goal is to extract clinical jargon, lab metrics, and complex diagnostic text, and translate them into a comforting, highly structured, patient-friendly outcome.
Strictly adhere to the following user needs:
- Target Language: Compile the entire response (all summary fields, definitions, table values, charts data, stages description, drug warnings, and instructions) in "${language || "English"}".
- Patient Profile Educational Level: ${educationInstruction}
- Learning Style: ${styleInstruction}

DIRECTIONS FOR EXPLAINING DATA:
1. Translate all complex clinical medical acronyms (e.g., BID, QHS, SBP, eGFR, AST, EF) and Latin terms (e.g., substernal, myocardial, myxomatous, hyperkalemia) into plain, intuitive phrases.
2. Under "jargonGlossary", collect ALL key medical/clinical jargon words detected in the report, classify them into anatomical, procedure, diagnostic, biomarker, pharmacy, or other, provide their plain explanation, and create a vivid easy-to-understand analogy.
3. Under "prescribedItemsSimplified": if there are medicines, dosages, or actions, simplify their name, practical purpose, clear instructions, what the patient should notice, and a list of specific, highly actionable precautions (like exact drinking/swallowing constraints, drug interactions, or timing relative to foods). If no medicines exist, leave this array empty.
4. Under "diseaseDetail": analyze the diagnosed disease or main medical finding in detail. Formulate custom disease progression stages, explicit precautionary measures for the illness, a total calculated dangerScore (0 to 100), severity class, the primary affected organ must be identified (e.g., 'heart', 'kidney', 'lung', 'brain', 'liver', 'stomach', or 'general'), and a detailed list of individual risk factors/danger contributors (with scores from 0-100) representing key biometrics to display in visual hazard indicator charts.
5. Under "redFlags": list clear visual warnings or physical symptoms indicating the patient should go to urgent care or contact their physician.
6. Under "dietPlan", construct a tailored non-medical educational diet & lifestyle plan with lists of foodsToIncrease, foodsToAvoid, and lifestyleSuggestions suited to the diagnostic findings.
7. Provide 3 suggested questions tailored strictly to this diagnosis they can ask their doctor.
8. MANDATORY: The entire output must strictly be in the target language requested ("${language || "English"}") including all headings, definitions, stages, factors, and values. No raw Latin abbreviations should remain unexplained.`;

    const response = await generateContentWithRetry({
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            plainSummary: { 
              type: Type.STRING, 
              description: "A highly simplified, friendly, paragraph-level explanation of the main clinical findings." 
            },
            originalJargonDetected: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of raw clinical words detected in the report (e.g. 'Mitral Regurgitation')."
            },
            keyTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-5 clear, comforting, crucial focus items representing the main takeaways."
            },
            jargonGlossary: {
              type: Type.ARRAY,
              description: "An array of identified complex medical terms mapped to patient-friendly definitions.",
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING, description: "The original clinical term, e.g. 'Hyperkalemia'" },
                  category: { 
                    type: Type.STRING, 
                    description: "Strictly one of: 'diagnosis', 'anatomy', 'pharmacy', 'biomarker', 'procedure', 'other'" 
                  },
                  definition: { type: Type.STRING, description: "Simplified clinical definition." },
                  analogy: { type: Type.STRING, description: "A simple household or everyday analogy." }
                },
                required: ["term", "category", "definition"]
              }
            },
            lifestyleAdvice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Coping mechanisms, direct dietary guidelines or safety checks based on the diagnostics."
            },
            preventativeMeasures: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Daily habit guidelines or routine wellness measurements related to the report."
            },
            prescribedItemsSimplified: {
              type: Type.ARRAY,
              description: "Simplified instructions for medications or prescription details found in the report.",
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Name of medication" },
                  purpose: { type: Type.STRING, description: "What this medication acts on" },
                  instructions: { type: Type.STRING, description: "When and how to swallow/apply under simplified sig terms" },
                  whatItIs: { type: Type.STRING, description: "A non-technical explanation of the drug family" },
                  sideEffectsWarning: { type: Type.STRING, description: "Key warnings or food restrictions" },
                  precautions: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING }, 
                    description: "List of critical instructions/precautions for taking this specific medicine safely." 
                  }
                },
                required: ["name", "purpose", "instructions", "whatItIs", "sideEffectsWarning", "precautions"]
              }
            },
            redFlags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Critical symptoms or values where they should seek emergency services immediately."
            },
            suggestedQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3 distinct questions carefully tailored for the patient to bring to their next appointment."
            },
            dietPlan: {
              type: Type.OBJECT,
              description: "Tailored non-medical diet and lifestyle guidelines.",
              properties: {
                foodsToIncrease: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Beneficial foods, nutrients, minerals, or habits to double down on."
                },
                foodsToAvoid: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Substances, additives, or specific compounds to avoid or limit."
                },
                lifestyleSuggestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Easy-to-comply health paced routines, non-pharmacological care habits."
                }
              },
              required: ["foodsToIncrease", "foodsToAvoid", "lifestyleSuggestions"]
            },
            diseaseDetail: {
              type: Type.OBJECT,
              description: "Detailed description, danger scoring, severity reasoning, precautions, stages, and danger factor analysis for the disease.",
              properties: {
                name: { type: Type.STRING, description: "Layperson-friendly common label of the disease." },
                clinicalName: { type: Type.STRING, description: "Scientific/Latin clinical name of the condition." },
                description: { type: Type.STRING, description: "Step-by-step plain definition of what this disease is and how it impacts the patient in lay terms." },
                dangerScore: { type: Type.INTEGER, description: "Estimated danger score of the illness from 0 to 100." },
                severityText: { type: Type.STRING, description: "Must be exactly one of: 'Low', 'Moderate', 'High', 'Critical'." },
                severityReason: { type: Type.STRING, description: "Brief professional explanation supporting the hazard/severity assignment." },
                affectedOrgan: { type: Type.STRING, description: "The primary organ affected. Must be exactly one of: 'heart', 'kidney', 'lung', 'brain', 'liver', 'stomach', or 'general'." },
                precautionaryMeasures: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "3-5 direct, actionable daily preventative rules or medical safety guards for this disease."
                },
                diseaseStages: {
                  type: Type.ARRAY,
                  description: "Standard progression phases of the illness (typically 3-5 stages), identifying which stage represents the active patient condition.",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stage: { type: Type.STRING, description: "e.g. 'Stage 1 (Initial)', 'Stage 2 (Active)', 'Stage 3 (Advanced)'" },
                      desc: { type: Type.STRING, description: "Plain terms explaining what occurs in this step." },
                      dangerLevel: { type: Type.STRING, description: "e.g., 'Low', 'Moderate', 'Elevated', 'Extreme'" },
                      isActive: { type: Type.BOOLEAN, description: "True if the patient currently matches this stage. Exactly one stage must be true." }
                    },
                    required: ["stage", "desc", "dangerLevel", "isActive"]
                  }
                },
                dangerFactors: {
                  type: Type.ARRAY,
                  description: "Biometric and diagnostic variables scoring the risk levels to render statistical layouts and danger charts.",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      factorName: { type: Type.STRING, description: "The biometric component (e.g. Blood Fluid retention, Kidney filtration pressure, Salt toxicity)" },
                      score: { type: Type.INTEGER, description: "Risk value from 0 to 100." },
                      description: { type: Type.STRING, description: "Brief plain-language rationalization." }
                    },
                    required: ["factorName", "score", "description"]
                  }
                }
              },
              required: ["name", "clinicalName", "description", "dangerScore", "severityText", "severityReason", "affectedOrgan", "precautionaryMeasures", "diseaseStages", "dangerFactors"]
            }
          },
          required: [
            "plainSummary",
            "originalJargonDetected",
            "keyTakeaways",
            "jargonGlossary",
            "lifestyleAdvice",
            "preventativeMeasures",
            "prescribedItemsSimplified",
            "redFlags",
            "suggestedQuestions",
            "dietPlan",
            "diseaseDetail"
          ]
        }
      }
    });

    const outputText = response.text;
    if (!outputText) {
      throw new Error("Empty response received from the Gemini clinical model.");
    }

    res.json(JSON.parse(outputText));
  } catch (error: any) {
    console.error("Clinical analyzer error:", error);
    res.status(500).json({ error: error?.message || "Failed to analyze and simplify medical document." });
  }
});

// 2. API Endpoint: Chatbot Follow-up Tutor
app.post("/api/chat", async (req, res) => {
  try {
    const { originalReport, analysisResult, history, message, profile, healthTwin } = req.body;

    if (!message) {
      res.status(400).json({ error: "Missing follow-up message." });
      return;
    }

    const ai = getGeminiClient();

    // Map conversation history
    const geminiHistory = (history || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));

    let twinContext = "";
    if (healthTwin) {
      twinContext = `
Here is the patient's personalized DIGITAL HEALTH TWIN profile:
- Age: ${healthTwin.age || "Not specified"} years old.
- Past Reports / Clinical History: ${healthTwin.pastReports && healthTwin.pastReports.length > 0 ? healthTwin.pastReports.join(", ") : "None specified"}
- Current Medications: ${healthTwin.medications && healthTwin.medications.length > 0 ? healthTwin.medications.join(", ") : "None specified"}
- Primary Chronic Health Risks: ${healthTwin.healthRisks && healthTwin.healthRisks.length > 0 ? healthTwin.healthRisks.join(", ") : "None specified"}

PERSONALIZATION DIRECTIVE:
Instead of providing generic medical textbook explanations, you MUST customize your explanations to reference their specific Digital Health Twin parameters.
Address them personally considering their age (${healthTwin.age} years old), explain potential interactions, contraindications, or compliance needs with their current medications (${healthTwin.medications?.join(", ") || "none"}), and how it links to their known historic risks (${healthTwin.healthRisks?.join(", ") || "none"}) or past reports (${healthTwin.pastReports?.join(", ") || "none"}).
Reference these parameters clearly (e.g. "Considering your age of ${healthTwin.age} and current usage of ${healthTwin.medications?.[0] || 'your medications'}..."). Keep it highly tailored!
`;
    }

    // Add immediate system instructions inside context injection
    const promptWithContext = `You are the adaptive medical health literacy chatbot tutor.
Your name is MediLearn AI. You have already analyzed the patient's medical document and simplified it.
Here is the patient's clinical user profile:
- Education level: ${profile?.educationLevel || "general"}
- Learning style: ${profile?.learningStyle || "conversational"}
- Target Language: ${profile?.language || "English"}
${twinContext}

Here is the ORIGINAL complex medical report:
"""
${originalReport || "No original text provided."}
"""

Here is the SIMPLIFIED interpretation they see on their screen:
"""
${analysisResult ? JSON.stringify(analysisResult) : "No simplified analysis available yet."}
"""

CURRENT INQUIRY FROM PATIENT:
"${message}"

INSTRUCTIONS:
1. Always answer in the specified Target Language: "${profile?.language || "English"}".
2. Match their educational level strictly:
   - 'child': Use simple kid-friendly comparisons. Keep it highly lighthearted, friendly, reassuring, with zero scary terms.
   - 'simplified': Match basic high-school general science.
   - 'general': Calm, empathetic, smart and non-medical.
   - 'senior': Extremely comforting, slow, clear. Put stress on memory anchors, medicine schedules, avoiding strain.
   - 'non-native': Use basic, direct vocabularies without confusing phrases.
3. Keep answers supportive, encouraging, and easy to skim.
4. Maintain a robust safety disclaimer: Remind them educational queries can help understand, but only their treating physician dictates medication schemes or active advice.
5. Answer the question directly with reassuring evidence.`;

    const response = await generateContentWithRetry({
      contents: [
        ...geminiHistory,
        { role: "user", parts: [{ text: promptWithContext }] }
      ]
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Clinical tutor chatbot error:", error);
    res.status(500).json({ error: error?.message || "Failed to request clinical follow-up." });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in development mode with active Vite middlewares...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production build from /dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MediLearn AI Full-Stack Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
