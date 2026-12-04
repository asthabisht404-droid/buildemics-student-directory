
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";



const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

export async function GET() {
  return NextResponse.json({
    message: "Resume analysis API is working!",
  });
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key is missing." },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a resume file." },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF resumes are supported." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Resume must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64File = buffer.toString("base64");

    const prompt = `
Analyze this student's resume and extract their professional and academic profile.

Return ONLY valid JSON in exactly this structure:

{
  "full_name": "Student's full name",
  "headline": "Short professional headline",
  "bio": "A concise third-person professional biography",
  "skills": ["skill 1", "skill 2"],
  "research_interests": ["interest 1", "interest 2"]
}

Instructions:
- Extract information only from the resume.
- Do not invent qualifications, skills, or experience.
- If a field is unavailable, return an empty string or empty array.
- Keep the bio concise and professional.
- Return JSON only, without markdown or code fences.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        {
          inlineData: {
            mimeType: "application/pdf",
            data: base64File,
          },
        },
        { text: prompt },
      ],
    });

    const responseText = response.text?.trim();

    if (!responseText) {
      throw new Error("Gemini returned an empty response.");
    }

    const cleanedText = responseText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    const parsed = JSON.parse(cleanedText);

    // Support both direct JSON and a nested profile response.
    const profile = parsed.profile ?? parsed;

    if (
      typeof profile !== "object" ||
      profile === null ||
      Array.isArray(profile)
    ) {
      throw new Error("AI returned an invalid profile.");
    }

    const profileData = {
      full_name:
        typeof profile.full_name === "string" ? profile.full_name : "",
      headline:
        typeof profile.headline === "string" ? profile.headline : "",
      bio: typeof profile.bio === "string" ? profile.bio : "",
      skills: Array.isArray(profile.skills) ? profile.skills : [],
      research_interests: Array.isArray(profile.research_interests)
        ? profile.research_interests
        : [],
    };

    return NextResponse.json({ profile: profileData });
  } catch (error) {
    console.error("Resume analysis error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Resume analysis failed. Please try again.",
      },
      { status: 500 }
    );
  }
}
