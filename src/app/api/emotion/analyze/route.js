import { NextResponse } from "next/server";
import { analyzeEmotion } from "@/lib/openai";

export async function POST(request) {
  try {
    const { text } = await request.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Text is required" },
        { status: 400 }
      );
    }

    const analysis = await analyzeEmotion(text);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Emotion analysis error:", error);
    return NextResponse.json(
      { error: "Failed to analyze emotion" },
      { status: 500 }
    );
  }
}
