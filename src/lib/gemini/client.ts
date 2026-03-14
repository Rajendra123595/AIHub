import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn('GEMINI_API_KEY is not set');
}

export const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Gemini 2.5 Flash has free-tier quota (5 RPM, 250K TPM). Gemini 2 Flash shows 0 quota on free tier.
export const SEARCH_MODEL = 'gemini-2.5-flash';
export const CHAT_MODEL = 'gemini-2.5-flash';
