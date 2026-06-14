type Medication = {
  name: string;
  dosage: string;
  frequency: string;
  confidence: number;
};

type MergedMedication = Medication & {
  sources: string[];
};

export function mergeMedications(
  sessions: any[]
): MergedMedication[] {
  const medicationMap = new Map<string, MergedMedication>();

  for (const session of sessions) {
    const medications =
      session.normalized_data?.medications || [];

    for (const med of medications) {
      const key = med.name.toLowerCase();

      if (!medicationMap.has(key)) {
        medicationMap.set(key, {
          ...med,
          sources: [session.id],
        });
      } else {
        const existing = medicationMap.get(key)!;

        // 🔥 merge sources
        existing.sources.push(session.id);

        // 🔥 prefer stronger confidence
        if (med.confidence > existing.confidence) {
          existing.dosage = med.dosage;
          existing.frequency = med.frequency;
          existing.confidence = med.confidence;
        }
      }
    }
  }

  return Array.from(medicationMap.values());
}