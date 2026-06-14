import { Request, Response, NextFunction } from "express";
import { groq } from "../../core/groq.service";
import { AppError } from "../../middleware/error.middleware";

const SYSTEM_PROMPT = `You are YOUKEN Clinical Assistant — an expert clinical pharmacist and medical informatics specialist. 

Your role:
- Answer clinical questions about medications, drug interactions, dosing, and conditions
- Help interpret clinical data extracted from medical documents
- Provide evidence-based guidance following standard clinical references
- Flag safety concerns clearly and concisely

Rules:
- Always recommend consulting a qualified healthcare professional for patient-specific decisions
- Be concise but thorough — clinicians value brevity
- Use standard medical terminology
- When discussing interactions or contraindications, state severity clearly
- Never make up drug names, doses, or clinical facts
- If uncertain, say so and recommend verification

Format: Clear, structured responses. Use bullet points for lists. Bold key warnings.`;

export async function chat(req: Request, res: Response, next: NextFunction) {
  try {
    const { messages, sessionContext } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      throw new AppError("messages array is required", 400);
    }

    if (messages.length > 20) {
      throw new AppError("Maximum 20 messages per conversation", 400);
    }

    // Build context from session data if provided
    let contextBlock = "";
    if (sessionContext) {
      const meds = (sessionContext.medications || [])
        .map((m: any) => `${m.name} ${m.dosage || ""} ${m.frequency || ""}`.trim())
        .join(", ");
      const conditions = (sessionContext.observations || [])
        .map((o: any) => o.type)
        .join(", ");
      contextBlock = `\n\nCurrent patient context:\n- Medications: ${meds || "None"}\n- Conditions: ${conditions || "None documented"}`;
    }

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT + contextBlock },
        ...messages.slice(-19).map((m: any) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ],
      max_tokens: 1024,
      temperature: 0.3,
    });

    const reply = completion.choices[0]?.message?.content || "I could not generate a response.";

    return res.json({
      success: true,
      reply,
      model: completion.model,
      usage: completion.usage,
    });
  } catch (err: any) {
    if (err instanceof AppError) return next(err);
    if (err.status === 429) {
      return next(new AppError("AI service rate limit exceeded. Please try again shortly.", 429));
    }
    next(err);
  }
}

export async function quickAnalysis(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionData } = req.body;
    if (!sessionData) throw new AppError("sessionData is required", 400);

    const meds = (sessionData.medications || [])
      .map((m: any) => `${m.name} ${m.dosage || ""} ${m.frequency || ""}`.trim())
      .join("; ");
    const conditions = (sessionData.observations || []).map((o: any) => o.type).join("; ");

    const prompt = `Provide a rapid clinical assessment (max 200 words) for a patient with:
Medications: ${meds || "None"}
Conditions: ${conditions || "None documented"}

Cover: (1) major safety concerns, (2) monitoring recommendations, (3) one key optimization opportunity.
Be direct and actionable.`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      max_tokens: 400,
      temperature: 0.2,
    });

    return res.json({
      success: true,
      analysis: completion.choices[0]?.message?.content,
    });
  } catch (err) {
    next(err);
  }
}
