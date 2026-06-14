export interface DrugInteraction {
  drugs: string[];
  severity: "low" | "medium" | "high" | "contraindicated";
  mechanism: string;
  clinicalEffect: string;
  management: string;
  references?: string;
}

// ─── Master Drug Interactions Database ────────────────────────────────────────
// Based on standard pharmacological references
const INTERACTION_DB: DrugInteraction[] = [
  // ── NSAID Interactions ──────────────────────────────────────────────────
  {
    drugs: ["ibuprofen", "warfarin"],
    severity: "high",
    mechanism: "NSAIDs displace warfarin from protein binding and inhibit platelet aggregation",
    clinicalEffect: "Increased risk of bleeding, especially GI hemorrhage",
    management: "Avoid combination. Use paracetamol for analgesia if anticoagulation needed.",
  },
  {
    drugs: ["ibuprofen", "aspirin"],
    severity: "medium",
    mechanism: "Ibuprofen competitively blocks COX-1 acetylation site used by aspirin",
    clinicalEffect: "Reduced cardioprotective effect of aspirin; increased GI risk",
    management: "Administer aspirin 2 hours before ibuprofen or use alternative analgesic.",
  },
  {
    drugs: ["ibuprofen", "metformin"],
    severity: "medium",
    mechanism: "NSAIDs reduce renal blood flow, decreasing metformin clearance",
    clinicalEffect: "Risk of metformin accumulation and lactic acidosis",
    management: "Monitor renal function. Avoid prolonged NSAID use in diabetic patients.",
  },
  {
    drugs: ["ibuprofen", "lisinopril"],
    severity: "high",
    mechanism: "NSAIDs antagonize the antihypertensive effect of ACE inhibitors",
    clinicalEffect: "Reduced blood pressure control; risk of acute kidney injury",
    management: "Avoid combination. Monitor BP and renal function if unavoidable.",
  },
  {
    drugs: ["ibuprofen", "amlodipine"],
    severity: "medium",
    mechanism: "NSAIDs cause sodium retention, counteracting calcium channel blockers",
    clinicalEffect: "Reduced antihypertensive efficacy",
    management: "Monitor blood pressure. Use paracetamol if analgesic needed.",
  },

  // ── Anticoagulant Interactions ──────────────────────────────────────────
  {
    drugs: ["warfarin", "metronidazole"],
    severity: "high",
    mechanism: "Metronidazole inhibits CYP2C9 and CYP3A4, reducing warfarin metabolism",
    clinicalEffect: "Significantly increased INR and bleeding risk",
    management: "Reduce warfarin dose by 25-50%. Monitor INR every 2-3 days during treatment.",
  },
  {
    drugs: ["warfarin", "fluconazole"],
    severity: "high",
    mechanism: "Fluconazole is a potent CYP2C9 inhibitor",
    clinicalEffect: "INR may increase 2-3 fold within days of starting fluconazole",
    management: "Reduce warfarin dose by 50%. Monitor INR closely. Consider topical antifungal.",
  },
  {
    drugs: ["warfarin", "ciprofloxacin"],
    severity: "high",
    mechanism: "CYP1A2 inhibition and altered gut flora affecting vitamin K synthesis",
    clinicalEffect: "Increased bleeding risk; elevated INR",
    management: "Monitor INR 3-5 days after starting/stopping ciprofloxacin. Adjust warfarin.",
  },
  {
    drugs: ["warfarin", "amiodarone"],
    severity: "contraindicated",
    mechanism: "Amiodarone inhibits CYP2C9, CYP3A4 and has long half-life effect",
    clinicalEffect: "Severe anticoagulant effect amplification. Life-threatening bleeding.",
    management: "Reduce warfarin by 30-50% upfront. Weekly INR monitoring for months.",
  },
  {
    drugs: ["aspirin", "clopidogrel"],
    severity: "medium",
    mechanism: "Dual antiplatelet therapy — additive antiplatelet effects",
    clinicalEffect: "Significantly increased bleeding risk (GI, intracranial)",
    management: "Use only when clinically indicated (ACS, recent stent). Add PPI cover.",
  },

  // ── Diabetes Medication Interactions ───────────────────────────────────
  {
    drugs: ["metformin", "alcohol"],
    severity: "high",
    mechanism: "Alcohol inhibits hepatic gluconeogenesis and increases lactate production",
    clinicalEffect: "Risk of lactic acidosis, especially in renal/hepatic impairment",
    management: "Advise patients to limit alcohol. Avoid in heavy drinkers.",
  },
  {
    drugs: ["glipizide", "fluconazole"],
    severity: "high",
    mechanism: "Fluconazole inhibits CYP2C9, reducing glipizide metabolism",
    clinicalEffect: "Severe hypoglycemia",
    management: "Reduce sulfonylurea dose by 50%. Monitor blood glucose closely.",
  },
  {
    drugs: ["glipizide", "ciprofloxacin"],
    severity: "medium",
    mechanism: "Ciprofloxacin may potentiate sulfonylurea hypoglycemic effect",
    clinicalEffect: "Hypoglycemia",
    management: "Monitor blood glucose. Patient education on hypoglycemia symptoms.",
  },
  {
    drugs: ["insulin", "metoprolol"],
    severity: "medium",
    mechanism: "Beta-blockers mask tachycardia (early hypoglycemia symptom)",
    clinicalEffect: "Masked hypoglycemia symptoms; prolonged hypoglycemia",
    management: "Prefer cardioselective beta-blockers. Educate on non-tachycardia hypoglycemia signs.",
  },

  // ── Cardiac Medication Interactions ────────────────────────────────────
  {
    drugs: ["digoxin", "amiodarone"],
    severity: "high",
    mechanism: "Amiodarone inhibits P-glycoprotein and CYP3A4, reducing digoxin clearance",
    clinicalEffect: "Digoxin toxicity: nausea, vision changes, arrhythmias",
    management: "Reduce digoxin dose by 50%. Monitor digoxin levels and ECG.",
  },
  {
    drugs: ["digoxin", "furosemide"],
    severity: "medium",
    mechanism: "Furosemide-induced hypokalemia increases digoxin toxicity",
    clinicalEffect: "Increased risk of digoxin-induced arrhythmias",
    management: "Monitor potassium and digoxin levels. Supplement potassium as needed.",
  },
  {
    drugs: ["simvastatin", "amlodipine"],
    severity: "medium",
    mechanism: "Amlodipine inhibits CYP3A4, increasing simvastatin exposure",
    clinicalEffect: "Increased risk of myopathy and rhabdomyolysis",
    management: "Cap simvastatin at 20mg when combined with amlodipine. Consider pravastatin.",
  },
  {
    drugs: ["simvastatin", "clarithromycin"],
    severity: "contraindicated",
    mechanism: "Clarithromycin is a potent CYP3A4 inhibitor, markedly increasing simvastatin AUC",
    clinicalEffect: "Severe rhabdomyolysis risk — up to 20x increase in simvastatin exposure",
    management: "Suspend statin therapy during clarithromycin course (typically 7-14 days).",
  },
  {
    drugs: ["atorvastatin", "clarithromycin"],
    severity: "high",
    mechanism: "CYP3A4 inhibition increases atorvastatin plasma levels",
    clinicalEffect: "Myopathy and rhabdomyolysis risk",
    management: "Use lowest atorvastatin dose or switch to pravastatin/rosuvastatin.",
  },

  // ── Antibiotic Interactions ─────────────────────────────────────────────
  {
    drugs: ["ciprofloxacin", "antacid"],
    severity: "medium",
    mechanism: "Divalent cations chelate ciprofloxacin, reducing absorption",
    clinicalEffect: "Reduced ciprofloxacin efficacy up to 90%",
    management: "Take ciprofloxacin 2 hours before or 6 hours after antacids.",
  },
  {
    drugs: ["metronidazole", "alcohol"],
    severity: "high",
    mechanism: "Metronidazole inhibits aldehyde dehydrogenase causing acetaldehyde buildup",
    clinicalEffect: "Disulfiram-like reaction: flushing, nausea, vomiting, palpitations",
    management: "Strict alcohol avoidance during treatment and 48 hours after completion.",
  },
  {
    drugs: ["tetracycline", "iron"],
    severity: "medium",
    mechanism: "Iron chelates tetracycline reducing absorption by up to 85%",
    clinicalEffect: "Treatment failure",
    management: "Separate administration by at least 2-3 hours.",
  },

  // ── Antihypertensive Interactions ──────────────────────────────────────
  {
    drugs: ["lisinopril", "potassium"],
    severity: "high",
    mechanism: "ACE inhibitors reduce aldosterone causing potassium retention",
    clinicalEffect: "Hyperkalemia: cardiac arrhythmias, muscle weakness",
    management: "Monitor serum potassium. Avoid potassium supplements unless deficient.",
  },
  {
    drugs: ["lisinopril", "spironolactone"],
    severity: "high",
    mechanism: "Additive potassium-sparing effects",
    clinicalEffect: "Severe hyperkalemia risk, especially in renal impairment",
    management: "Monitor potassium and renal function regularly. Use low-dose spironolactone.",
  },
  {
    drugs: ["amlodipine", "clarithromycin"],
    severity: "medium",
    mechanism: "CYP3A4 inhibition increases amlodipine plasma concentrations",
    clinicalEffect: "Enhanced antihypertensive effect; hypotension risk",
    management: "Monitor blood pressure. Reduce amlodipine dose if significant hypotension.",
  },
  {
    drugs: ["metoprolol", "verapamil"],
    severity: "contraindicated",
    mechanism: "Additive negative chronotropic and dromotropic effects",
    clinicalEffect: "Severe bradycardia, heart block, cardiac arrest",
    management: "Avoid combination. If needed, monitor with ECG in hospital setting.",
  },

  // ── Mental Health / CNS Interactions ───────────────────────────────────
  {
    drugs: ["sertraline", "tramadol"],
    severity: "high",
    mechanism: "Combined serotonergic activity plus tramadol-SSRI seizure threshold lowering",
    clinicalEffect: "Serotonin syndrome and/or seizures",
    management: "Avoid combination. Use paracetamol or NSAIDs for pain in SSRI patients.",
  },
  {
    drugs: ["fluoxetine", "tramadol"],
    severity: "high",
    mechanism: "Fluoxetine inhibits CYP2D6 (tramadol conversion) and is serotonergic",
    clinicalEffect: "Serotonin syndrome; reduced tramadol analgesia",
    management: "Avoid. Use alternative analgesic.",
  },
  {
    drugs: ["diazepam", "alcohol"],
    severity: "high",
    mechanism: "Additive CNS and respiratory depression",
    clinicalEffect: "Excessive sedation, respiratory depression, coma, death",
    management: "Strict alcohol avoidance. Patient counselling essential.",
  },
  {
    drugs: ["lithium", "ibuprofen"],
    severity: "high",
    mechanism: "NSAIDs reduce renal prostaglandin synthesis, decreasing lithium clearance",
    clinicalEffect: "Lithium toxicity: tremor, ataxia, confusion, cardiac arrhythmias",
    management: "Avoid NSAIDs. Use paracetamol. Monitor lithium levels if NSAID unavoidable.",
  },

  // ── Immunosuppressant Interactions ──────────────────────────────────────
  {
    drugs: ["cyclosporine", "clarithromycin"],
    severity: "contraindicated",
    mechanism: "CYP3A4 inhibition causes marked cyclosporine accumulation",
    clinicalEffect: "Nephrotoxicity, neurotoxicity",
    management: "Use azithromycin instead. Monitor cyclosporine levels urgently if unavoidable.",
  },
  {
    drugs: ["methotrexate", "ibuprofen"],
    severity: "high",
    mechanism: "NSAIDs reduce renal elimination of methotrexate",
    clinicalEffect: "Methotrexate toxicity: myelosuppression, mucositis, nephrotoxicity",
    management: "Avoid NSAIDs around weekly methotrexate dose. Use paracetamol.",
  },

  // ── General Pairs ───────────────────────────────────────────────────────
  {
    drugs: ["paracetamol", "alcohol"],
    severity: "medium",
    mechanism: "Chronic alcohol use induces CYP2E1, generating more toxic paracetamol metabolite",
    clinicalEffect: "Hepatotoxicity at lower doses than usual",
    management: "Limit paracetamol to ≤2g/day in regular drinkers. Avoid in heavy drinkers.",
  },
  {
    drugs: ["omeprazole", "clopidogrel"],
    severity: "medium",
    mechanism: "Omeprazole inhibits CYP2C19, reducing clopidogrel activation",
    clinicalEffect: "Reduced antiplatelet efficacy; increased cardiovascular event risk",
    management: "Use pantoprazole instead (less CYP2C19 inhibition). Discuss with cardiologist.",
  },
  {
    drugs: ["azithromycin", "hydroxychloroquine"],
    severity: "high",
    mechanism: "Additive QT interval prolongation",
    clinicalEffect: "Torsades de pointes; ventricular fibrillation",
    management: "Avoid combination. If necessary, ECG monitoring required.",
  },
];

// ─── Lookup Index ─────────────────────────────────────────────────────────────
function normalizeForLookup(name: string): string {
  return name.toLowerCase().trim();
}

export interface DetectedInteraction {
  drug1: string;
  drug2: string;
  severity: DrugInteraction["severity"];
  clinicalEffect: string;
  management: string;
  mechanism: string;
}

export function detectInteractions(medications: Array<{ name: string }>): DetectedInteraction[] {
  const detected: DetectedInteraction[] = [];
  const names = medications.map((m) => normalizeForLookup(m.name));

  for (const interaction of INTERACTION_DB) {
    const [drugA, drugB] = interaction.drugs;
    if (names.includes(drugA) && names.includes(drugB)) {
      // Find original casing
      const orig1 = medications.find(m => normalizeForLookup(m.name) === drugA)?.name || drugA;
      const orig2 = medications.find(m => normalizeForLookup(m.name) === drugB)?.name || drugB;
      detected.push({
        drug1: orig1,
        drug2: orig2,
        severity: interaction.severity,
        clinicalEffect: interaction.clinicalEffect,
        management: interaction.management,
        mechanism: interaction.mechanism,
      });
    }
  }

  // Sort by severity
  const order = { contraindicated: 0, high: 1, medium: 2, low: 3 };
  detected.sort((a, b) => order[a.severity] - order[b.severity]);

  return detected;
}

export function getInteractionCount(): number {
  return INTERACTION_DB.length;
}
