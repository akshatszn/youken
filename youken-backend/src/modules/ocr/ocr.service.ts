import Tesseract from "tesseract.js";

export async function extractTextFromImage(buffer: Buffer): Promise<string> {
  const result = await Tesseract.recognize(buffer, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text") {
        console.log(`🧠 OCR Progress: ${Math.round(m.progress * 100)}%`);
      }
    },
  });

  return result.data.text;
}