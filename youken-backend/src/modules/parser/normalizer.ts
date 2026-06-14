import { ParsedMedicalData } from "./medical.parser";
import { matchMedication } from "../medications/matcher.service";

export async function normalizeMedicalData(
  data: ParsedMedicalData
) {
  const normalizedMeds = await Promise.all(
    data.medications.map(async (med) => {
      let rawName = med.name || "";

      // 🔥 remove dosage/frequency junk
      rawName = rawName
        .replace(/\b\d+mg\b/i, "")
        .replace(
          /once daily|twice daily|thrice daily/gi,
          ""
        )
        .trim();

      // 🔥 medication identity resolution
      const matchResult =
        await matchMedication(rawName);

      return {
        originalName: med.name,

        name:
          matchResult.matchedDrug ||
          rawName,

        dosage:
          med.dosage || "unknown",

        frequency:
          med.frequency || "unknown",

        confidence:
          Math.min(
            med.confidence,
            matchResult.confidence || 1
          ),

        matchType:
          matchResult.matchType,
      };
    })
  );

  return {
    medications: normalizedMeds,

    observations:
      data.observations || [],
  };
}