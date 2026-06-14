import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

if (!process.env.GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY not found in environment variables");
}

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});