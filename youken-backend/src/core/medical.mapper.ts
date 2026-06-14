import { medicalDictionary } from "./medical.dictionary";

export function applyMedicalDictionary(text: string): string {
  let updatedText = text;

  Object.entries(medicalDictionary).forEach(([key, value]) => {
    const regex = new RegExp(`\\b${key}\\b`, "gi");
    updatedText = updatedText.replace(regex, value);
  });

  return updatedText;
}