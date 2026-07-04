import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { text, jobDescription, studentName, companyName, jobRole } = req.body || {};
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `You are an expert ATS (Applicant Tracking System) specialist, resume writer, and career coach with 15+ years of experience helping candidates optimize resumes for top companies like Google, Amazon, Microsoft, and other Fortune 500 companies.

Analyze the following resume against the job description and provide a COMPLETE, COMPREHENSIVE analysis with ALL of the following components.

---

RESUME TEXT:
${text || 'No resume text provided.'}

JOB DESCRIPTION:
${jobDescription || 'A modern software engineering or tech role requiring solid problem solving, coding, system design, and communication skills.'}

STUDENT NAME: ${studentName || 'Candidate'}
COMPANY NAME: ${companyName || 'Top Tech Company'}
JOB ROLE: ${jobRole || 'Software Engineer'}

---

Provide your analysis in the following EXACT JSON format with ALL sections filled:

{
  "ats_score": {
    "overall": 0,
    "keyword_match": 0,
    "skills_match": 0,
    "experience_match": 0,
    "education_match": 0,
    "formatting_score": 0,
    "status": "Excellent/Good/Fair/Poor",
    "status_message": "One sentence status message"
  },
  "skills_analysis": {
    "present": ["skill1"],
    "missing": ["skill1"],
    "critical_missing": ["skill1"],
    "relevance_score": 0,
    "skill_gap_analysis": {
      "strong_match": ["skill1"],
      "missing_skills": ["skill1"],
      "extra_skills": ["skill1"],
      "improvement_plan": [{"skill": "Skill Name", "action": "How to acquire or showcase", "priority": "High/Medium/Low", "timeline": "1 week/1 month/3 months"}]
    }
  },
  "keywords_analysis": {
    "found": ["keyword1"],
    "missing": ["keyword1"],
    "critical_missing": ["keyword1"],
    "total_jd_keywords": 0,
    "matched_percentage": 0,
    "keyword_density_score": 0,
    "keyword_placement_suggestions": ["suggestion1"]
  },
  "summary_analysis": {
    "quality": "Excellent/Good/Fair/Poor",
    "score": 0,
    "feedback": "Detailed feedback",
    "strengths": ["strength1"],
    "weaknesses": ["weakness1"],
    "suggested_improvement": "Write the improved summary here"
  },
  "experience_analysis": {
    "quality": "Excellent/Good/Fair/Poor",
    "score": 0,
    "star_format_used": true,
    "quantifiable_achievements": 0,
    "feedback": "Detailed feedback"
  },
  "recommendations": ["recommendation1"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    return res.json({ text: response.text || '{}' });
  } catch (error) {
    console.error('Analyze resume error:', error);
    return res.status(500).json({ error: 'Failed to analyze resume', details: error instanceof Error ? error.message : 'Unknown error' });
  }
}
