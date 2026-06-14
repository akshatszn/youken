import { extractTextFromImage } from "../ocr/ocr.service";
import { parseMedicalText } from "../parser/medical.parser";
import { normalizeMedicalData } from "../parser/normalizer";
import { mapToFHIR } from "../fhir/fhir.mapper";
import { applyMedicalDictionary } from "../../core/medical.mapper";
import { generateClinicalInsights } from "../insights/insights.engine";
import { supabase } from "../../core/supabase.client";
import { AppError } from "../../middleware/error.middleware";

const SUPPORTED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/tiff",
  "image/bmp",
  "image/gif",
];

export interface ProcessDocumentResult {
  success: boolean;
  sessionId: string | null;
  rawText: string;
  structuredData: any;
  normalizedData: any;
  fhirData: any;
  insights: any[];
  processingTime: number;
  patientId?: string;
}

export async function processDocument(
  file: Express.Multer.File,
  patientId?: string
): Promise<ProcessDocumentResult> {
  const start = Date.now();
  const { mimetype, buffer, originalname } = file;

  if (!SUPPORTED_MIME_TYPES.includes(mimetype)) {
    throw new AppError(
      `Unsupported file type: ${mimetype}. Supported: ${SUPPORTED_MIME_TYPES.join(", ")}`,
      400,
      "UNSUPPORTED_FILE_TYPE"
    );
  }

  if (buffer.length > 10 * 1024 * 1024) {
    throw new AppError("File too large. Maximum size is 10MB.", 400, "FILE_TOO_LARGE");
  }

  // Step 1: OCR
  let rawText: string;
  try {
    rawText = await extractTextFromImage(buffer);
  } catch (err: any) {
    throw new AppError(`OCR extraction failed: ${err.message}`, 500, "OCR_FAILED");
  }

  if (!rawText || rawText.trim().length < 10) {
    throw new AppError(
      "Could not extract meaningful text from this image. Please ensure the image is clear and contains readable text.",
      422,
      "INSUFFICIENT_TEXT"
    );
  }

  // Step 2: Medical dictionary normalization
  const extractedText = applyMedicalDictionary(rawText);

  // Step 3: AI clinical parsing
  let parsedData: any;
  try {
    parsedData = await parseMedicalText(extractedText);
  } catch (err: any) {
    throw new AppError(`Clinical parsing failed: ${err.message}`, 500, "PARSING_FAILED");
  }

  // Step 4: Normalize medications
  const normalizedData = await normalizeMedicalData(parsedData);

  // Step 5: FHIR mapping
  const fhirData = mapToFHIR(normalizedData);

  // Step 6: Clinical insights (async, with AI)
  const insights = await generateClinicalInsights(normalizedData);

  const processingTime = Date.now() - start;

  // Step 7: Persist to DB
  const { data: savedSession, error } = await supabase
    .from("sessions")
    .insert([{
      patient_id: patientId || null,
      user_id: null,
      raw_text: extractedText,
      structured_data: parsedData,
      normalized_data: normalizedData,
      fhir_data: fhirData,
      insights,
      file_name: originalname,
      mime_type: mimetype,
      processing_time_ms: processingTime,
    }])
    .select()
    .single();

  if (error) {
    console.error("❌ DB save error:", error);
    // Don't throw — return result without sessionId
  }

  // If patient linked, update their medication timeline
  if (patientId && savedSession) {
    await supabase.from("patient_sessions").insert([{
      patient_id: patientId,
      session_id: savedSession.id,
    }]).catch(console.error);
  }

  return {
    success: true,
    sessionId: savedSession?.id || null,
    rawText: extractedText,
    structuredData: parsedData,
    normalizedData,
    fhirData,
    insights,
    processingTime,
    patientId,
  };
}
