export function mapToFHIR(data: any) {
  const resources: any[] = [];

  // MedicationRequest mapping
  (data.medications || []).forEach((med: any, index: number) => {
    resources.push({
      resourceType: "MedicationRequest",
      id: `med-${index}`,
      status: "active",
      intent: "order",
      medicationCodeableConcept: {
        text: med.name,
      },
      dosageInstruction: [
        {
          text: `${med.dosage} - ${med.frequency}`,
        },
      ],
    });
  });

  // Observation mapping
  (data.observations || []).forEach((obs: any, index: number) => {
    resources.push({
      resourceType: "Observation",
      id: `obs-${index}`,
      status: "final",
      code: {
        text: obs.type,
      },
      valueString: String(obs.value),
    });
  });

  return {
    resourceType: "Bundle",
    type: "collection",
    entry: resources.map((resource) => ({
      resource,
    })),
  };
}