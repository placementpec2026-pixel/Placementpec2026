import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userAnswer, question } = req.body || {};
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Evaluate this interview answer. User answered "${userAnswer}" to the question "${question}". Provide brief, constructive feedback (2 sentences max).`,
    });

    return res.json({ text: response.text || 'Good answer, keep going!' });
  } catch (error) {
    console.error('Evaluate answer error:', error);
    return res.status(500).json({ error: 'Failed to evaluate answer', details: error instanceof Error ? error.message : 'Unknown error' });
  }
}
