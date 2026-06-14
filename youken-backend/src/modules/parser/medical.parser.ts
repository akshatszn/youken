import { groq } from "../../core/groq.service";

export interface ParsedMedicalData {
  medications: {
    name: string;
    dosage: string;
    frequency: string;
    confidence: number;
  }[];
  observations: {
    type: string;
    value: string | number;
    confidence: number;
  }[];
}

export async function parseMedicalText(text: string): Promise<ParsedMedicalData> {
  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      temperature: 0,
      messages: [
        {
          role: "system",
          content: `
You are a STRICT medical JSON extraction engine.

Return ONLY valid JSON. No explanation, no markdown, no extra text.

Schema:
{
  "medications": [
    {
      "name": "",
      "dosage": "",
      "frequency": "",
      "confidence": 0
    }
  ],
  "observations": [
    {
      "type": "",
      "value": "",
      "confidence": 0
    }
  ]
}

Rules:
- "Paracetamol 500mg twice daily" → medication
- Hypertension → observation
- Diabetes Mellitus → observation
- value for conditions = "present"
- confidence between 0.8–1 if clear
- NEVER return empty arrays if data exists
- ALWAYS return valid JSON
          `,
        },
        {
          role: "user",
          content: text,
        },
      ],
    });

    const content = response.choices[0].message.content;

    console.log("\n====================");
    console.log("🧠 RAW GROQ OUTPUT:");
    console.log(content);
    console.log("====================\n");

    if (!content) {
      throw new Error("Empty Groq response");
    }

    // 🔥 STEP 1 — CLEAN OUTPUT
    const cleaned = content
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    // 🔥 STEP 2 — EXTRACT JSON
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new Error("No valid JSON found in Groq response");
    }

    // 🔥 STEP 3 — PARSE
    return JSON.parse(jsonMatch[0]);

  } catch (error: any) {
  console.log("❌ GROQ ERROR:", error?.message || error);
  
    return {
      medications: [],
      observations: [],
    };
  }
}