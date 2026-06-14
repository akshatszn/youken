import { supabase } from "../../core/supabase.client";
import stringSimilarity from "string-similarity";

export type MedicationMatch = {
  input: string;
  matchedDrug: string | null;
  confidence: number;
  matchType:
    | "EXACT"
    | "ALIAS"
    | "FUZZY"
    | "UNRESOLVED";
};

function normalizeText(text: string) {
  return text
    .toLowerCase()

    // 🔥 OCR corrections
    .replace(/rn/g, "m")
    .replace(/vv/g, "w")
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/5/g, "s")

    // remove spaces/symbols
    .replace(/[^a-z0-9]/g, "");
}

export async function matchMedication(
  rawName: string
): Promise<MedicationMatch> {
  const normalizedInput =
    normalizeText(rawName);

  // =========================
  // 🔥 EXACT MATCH
  // =========================

  const { data: exactMatches } =
    await supabase
      .from("medications_master")
      .select("*")
      .ilike("generic_name", rawName)
      .limit(1);

  if (exactMatches && exactMatches.length > 0) {
    return {
      input: rawName,
      matchedDrug:
        exactMatches[0].generic_name,
      confidence: 0.99,
      matchType: "EXACT",
    };
  }

  // =========================
  // 🔥 ALIAS MATCH
  // =========================

  const { data: aliasMatches, error } =
  await supabase
    .from("medications_master")
    .select("*");

  console.log("ALIAS MATCHES:", aliasMatches);
  console.log("FETCH ERROR:", error);

  if (aliasMatches) {
    for (const med of aliasMatches) {
      const aliases =
        med.aliases || [];

      const found = aliases.find(
        (a: string) =>
          normalizeText(a) ===
          normalizedInput
      );

      if (found) {
        return {
          input: rawName,
          matchedDrug: med.generic_name,
          confidence: 0.95,
          matchType: "ALIAS",
        };
      }
    }
  }

 // =========================
// 🔥 FUZZY MATCH
// =========================

if (aliasMatches) {
  let bestMatch = null;
  let bestScore = 0;

  for (const med of aliasMatches) {
    const normalizedDrug =
      normalizeText(med.generic_name);

    console.log(
      "COMPARE:",
      normalizedInput,
      normalizedDrug
    );

    const score =
      stringSimilarity.compareTwoStrings(
        normalizedInput,
        normalizedDrug
      );

    console.log("SCORE:", score);

    if (score > bestScore) {
      bestScore = score;
      bestMatch = med;
    }
  }

  console.log("BEST SCORE:", bestScore);

  if (bestMatch && bestScore > 0.5) {
    return {
      input: rawName,
      matchedDrug:
        bestMatch.generic_name,
      confidence:
        Number(bestScore.toFixed(2)),
      matchType: "FUZZY",
    };
  }
}
  // =========================
  // ❌ SAFE FALLBACK
  // =========================

  return {
    input: rawName,
    matchedDrug: null,
    confidence: 0,
    matchType: "UNRESOLVED",
  };
}