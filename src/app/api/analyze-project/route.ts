import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";



const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

function parseAIResponse(text: string) {
  const cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleaned);
}

// Test endpoint
export async function GET() {
  return NextResponse.json({
    message: "Project analysis API is working!",
  });
}

export async function POST(request: Request) {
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
        { error: "Please upload a project file." },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Project file must be smaller than 10 MB." },
        { status: 400 }
      );
    }

    const supportedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "text/plain",
    ];

    if (!supportedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          error:
            "AI analysis supports PDF, PNG, JPG, and TXT files. ZIP files can be uploaded but cannot be analyzed.",
        },
        { status: 400 }
      );
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const prompt = `
Analyze this student's project and extract its details.

Return ONLY valid JSON in exactly this structure:

{
  "project_title": "Project title",
  "project_description": "A clear description of the project",
  "technologies": ["Technology 1", "Technology 2"]
}

Instructions:
- Identify the actual project title if available.
- Explain the project's purpose and functionality.
- Extract technologies, programming languages, frameworks and tools.
- Do not invent technologies or features.
- Keep the description clear and professional.
- Return technologies as an array of strings.
- If information is missing, use an empty string or empty array.
- Do not include Markdown or explanations.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: file.type,
                data: fileBuffer.toString("base64"),
              },
            },
            { text: prompt },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    if (!response.text) {
      throw new Error("Gemini returned an empty response.");
    }

    const result = parseAIResponse(response.text);

    const project = {
      project_title: String(result.project_title || ""),
      project_description: String(result.project_description || ""),
      technologies: Array.isArray(result.technologies)
        ? result.technologies
        : [],
    };

    return NextResponse.json({ project });
  } catch (error) {
    console.error("Project analysis error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Project analysis failed. Please try again.",
      },
      { status: 500 }
    );
  }
}