import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';

function cleanJsonString(str: string): string {
  let cleaned = str.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/i, '');
    if (cleaned.endsWith('```')) {
      cleaned = cleaned.slice(0, -3);
    }
  }
  return cleaned.trim();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: 'Generate 5 common behavioral interview questions for a software engineering role. Return as a plain JSON array of strings.',
      config: { responseMimeType: 'application/json' },
    });

    return res.json({ text: cleanJsonString(response.text || '[]') });
  } catch (error) {
    console.error('Generate questions error:', error);
    return res.status(500).json({ error: 'Failed to generate questions', details: error instanceof Error ? error.message : 'Unknown error' });
  }
}
