import { groq } from "../../core/groq.service";
import { detectInteractions, DetectedInteraction } from "../medications/interactions.service";

export interface ClinicalInsight {
  type: "risk" | "medication" | "interaction" | "info" | "recommendation" | "contraindication";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  message: string;
  action?: string;
  source?: string;
}

// ─── Rule-Based Engine ────────────────────────────────────────────────────────
function applyRules(data: any): ClinicalInsight[] {
  const insights: ClinicalInsight[] = [];

  const conditions = (data.observations || []).map((o: any) => o.type?.toLowerCase() || "");
  const medNames = (data.medications || []).map((m: any) => m.name?.toLowerCase() || "");
  const meds = data.medications || [];

  // ── Polypharmacy Warning ─────────────────────────────────────────────────
  if (meds.length >= 5) {
    insights.push({
      type: "risk",
      severity: meds.length >= 8 ? "high" : "medium",
      title: "Polypharmacy Detected",
      message: `Patient is on ${meds.length} medications. Polypharmacy increases interaction risk and adherence challenges.`,
      action: "Conduct comprehensive medication review. Consider deprescribing candidates.",
    });
  }

  // ── Cardiovascular Risk ──────────────────────────────────────────────────
  if (conditions.includes("hypertension") && conditions.includes("diabetes mellitus")) {
    insights.push({
      type: "risk",
      severity: "high",
      title: "Combined Cardiometabolic Risk",
      message: "Hypertension + Diabetes significantly elevates cardiovascular and renal risk.",
      action: "Target BP <130/80 mmHg. Achieve HbA1c <7%. Annual microalbuminuria screening.",
    });
  }

  if (conditions.includes("hypertension") && conditions.includes("hyperlipidemia")) {
    insights.push({
      type: "risk",
      severity: "high",
      title: "High Atherosclerosis Risk",
      message: "Hypertension combined with hyperlipidemia markedly increases stroke and MI risk.",
      action: "Statin therapy recommended. Target LDL <70 mg/dL. Lifestyle intervention.",
    });
  }

  if (conditions.includes("heart failure") && medNames.some(m => m.includes("nsaid") || m === "ibuprofen" || m === "naproxen")) {
    insights.push({
      type: "contraindication",
      severity: "critical",
      title: "NSAID Contraindicated in Heart Failure",
      message: "NSAIDs cause sodium retention and reduce renal prostaglandins, worsening heart failure.",
      action: "STOP NSAIDs immediately. Use paracetamol for analgesia.",
    });
  }

  // ── Renal Considerations ─────────────────────────────────────────────────
  if (conditions.includes("chronic kidney disease") || conditions.includes("ckd")) {
    if (medNames.includes("metformin")) {
      insights.push({
        type: "contraindication",
        severity: "high",
        title: "Metformin in CKD",
        message: "Metformin may accumulate in renal impairment, risking lactic acidosis.",
        action: "Check eGFR. Reduce/stop if eGFR <30. Use with caution if eGFR 30-45.",
      });
    }
    if (medNames.includes("ibuprofen") || medNames.includes("diclofenac")) {
      insights.push({
        type: "contraindication",
        severity: "critical",
        title: "NSAID Contraindicated in CKD",
        message: "NSAIDs reduce glomerular filtration and accelerate CKD progression.",
        action: "Avoid NSAIDs. Use paracetamol for pain.",
      });
    }
  }

  // ── Diabetes-Specific ────────────────────────────────────────────────────
  if (conditions.includes("diabetes mellitus") || conditions.includes("type 2 diabetes")) {
    insights.push({
      type: "recommendation",
      severity: "low",
      title: "Diabetes Monitoring Protocol",
      message: "Diabetic patient on file. Structured monitoring required.",
      action: "HbA1c every 3 months. Annual eye/foot/kidney screening. BP monitoring.",
    });
    if (!medNames.includes("metformin") && !medNames.some(m => m.includes("glipi") || m.includes("insu"))) {
      insights.push({
        type: "recommendation",
        severity: "medium",
        title: "Diabetes Treatment Review",
        message: "No diabetes medication detected despite diabetes diagnosis in records.",
        action: "Review if appropriate medication is prescribed. Consider initiating metformin.",
      });
    }
  }

  // ── Hypertension-Specific ────────────────────────────────────────────────
  if (conditions.includes("hypertension")) {
    insights.push({
      type: "recommendation",
      severity: "low",
      title: "Hypertension Management",
      message: "Hypertensive patient. Monitor BP regularly.",
      action: "Target BP <140/90 mmHg (<130/80 in diabetes/CKD). DASH diet. Exercise.",
    });
  }

  // ── Medication-Specific Insights ─────────────────────────────────────────
  if (medNames.includes("warfarin") || medNames.includes("acenocoumarol")) {
    insights.push({
      type: "medication",
      severity: "high",
      title: "Anticoagulant Monitoring Required",
      message: "Patient on oral anticoagulant. Narrow therapeutic window with serious bleeding risk.",
      action: "Regular INR monitoring. Bleeding precautions. Drug and food interaction counselling.",
    });
  }

  if (medNames.includes("lithium")) {
    insights.push({
      type: "medication",
      severity: "high",
      title: "Lithium Narrow Therapeutic Index",
      message: "Lithium has narrow therapeutic window. Toxicity can occur at therapeutic doses.",
      action: "Monitor serum lithium levels. Avoid NSAIDs, ACE inhibitors, and dehydration.",
    });
  }

  if (medNames.includes("digoxin")) {
    insights.push({
      type: "medication",
      severity: "high",
      title: "Digoxin Toxicity Risk",
      message: "Digoxin has narrow therapeutic index. Electrolyte imbalances increase toxicity.",
      action: "Monitor digoxin levels, potassium, and renal function regularly. ECG if symptoms.",
    });
  }

  // ── Low-confidence medication flag ──────────────────────────────────────
  const lowConfidenceMeds = meds.filter((m: any) => m.confidence < 0.6);
  if (lowConfidenceMeds.length > 0) {
    insights.push({
      type: "info",
      severity: "low",
      title: "Low OCR Confidence",
      message: `${lowConfidenceMeds.length} medication(s) extracted with low confidence: ${lowConfidenceMeds.map((m: any) => m.name).join(", ")}`,
      action: "Manually verify these medication names against the original document.",
    });
  }

  return insights;
}

// ─── Drug Interaction Insights ────────────────────────────────────────────────
function buildInteractionInsights(interactions: DetectedInteraction[]): ClinicalInsight[] {
  return interactions.map((ix) => ({
    type: "interaction" as const,
    severity: ix.severity === "contraindicated" ? "critical" : ix.severity,
    title: `${ix.drug1} + ${ix.drug2}`,
    message: ix.clinicalEffect,
    action: ix.management,
    source: `Mechanism: ${ix.mechanism}`,
  }));
}

// ─── AI-Enhanced Summary Insight ─────────────────────────────────────────────
async function generateAISummaryInsight(data: any, ruleInsights: ClinicalInsight[]): Promise<ClinicalInsight | null> {
  if (!process.env.GROQ_API_KEY) return null;

  try {
    const summaryPrompt = `You are a clinical pharmacist reviewing a patient's medication record.

Patient data:
- Medications: ${(data.medications || []).map((m: any) => `${m.name} ${m.dosage} ${m.frequency}`).join(", ") || "None"}
- Conditions: ${(data.observations || []).map((o: any) => o.type).join(", ") || "None documented"}
- Rule-based insights found: ${ruleInsights.length}

Provide ONE concise clinical summary insight that adds value beyond the rule-based insights. Focus on:
- Therapeutic gaps (missing medications for conditions)
- Adherence considerations
- Patient-specific optimization
- Any concerning pattern not already covered

Respond in this exact JSON format (no markdown):
{"title": "...", "message": "...", "action": "..."}`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: summaryPrompt }],
      max_tokens: 300,
      temperature: 0.2,
    });

    const text = completion.choices[0]?.message?.content?.trim() || "";
    const parsed = JSON.parse(text);

    return {
      type: "recommendation",
      severity: "medium",
      title: parsed.title,
      message: parsed.message,
      action: parsed.action,
      source: "AI Clinical Summary",
    };
  } catch {
    return null;
  }
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export async function generateClinicalInsights(data: any): Promise<ClinicalInsight[]> {
  const ruleInsights = applyRules(data);

  // Drug interactions
  const interactionResults = detectInteractions(data.medications || []);
  const interactionInsights = buildInteractionInsights(interactionResults);

  let allInsights = [...interactionInsights, ...ruleInsights];

  // AI summary (optional, non-blocking)
  if (allInsights.length > 0 || (data.medications || []).length > 0) {
    const aiInsight = await generateAISummaryInsight(data, allInsights).catch(() => null);
    if (aiInsight) allInsights.push(aiInsight);
  }

  // Fallback
  if (allInsights.length === 0) {
    allInsights.push({
      type: "info",
      severity: "low",
      title: "No Major Clinical Risks Detected",
      message: "No significant drug interactions or high-risk clinical patterns identified from available data.",
      action: "Continue current management. Revalidate if clinical condition changes.",
    });
  }

  // Sort: critical > high > medium > low
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  allInsights.sort((a, b) => (severityOrder[a.severity] ?? 4) - (severityOrder[b.severity] ?? 4));

  return allInsights;
}

// Sync version for non-async contexts
export function generateClinicalInsightsSync(data: any): ClinicalInsight[] {
  const ruleInsights = applyRules(data);
  const interactionResults = detectInteractions(data.medications || []);
  const interactionInsights = buildInteractionInsights(interactionResults);

  const all = [...interactionInsights, ...ruleInsights];
  if (all.length === 0) {
    all.push({
      type: "info",
      severity: "low",
      title: "No Major Clinical Risks Detected",
      message: "No significant drug interactions or high-risk patterns identified.",
      action: "Continue current management.",
    });
  }
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  return all.sort((a, b) => (severityOrder[a.severity] ?? 4) - (severityOrder[b.severity] ?? 4));
}
