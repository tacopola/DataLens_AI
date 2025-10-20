import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      prompt: string;
      dataPreview: unknown;
    };
    const { prompt } = body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "api key not configured" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const summary = response.text;

    return NextResponse.json({ summary });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Failed to generate summary";
    console.error("Gemini API Error:", error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
