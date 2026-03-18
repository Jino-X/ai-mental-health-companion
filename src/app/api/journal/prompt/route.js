import { NextResponse } from "next/server";
import { generateJournalPrompt } from "@/lib/openai";

export async function POST(request) {
  try {
    const { mood, recentEntries } = await request.json();

    const prompt = await generateJournalPrompt(mood || "neutral", recentEntries || []);

    return NextResponse.json({ prompt });
  } catch (error) {
    console.error("Journal prompt error:", error);
    return NextResponse.json(
      { error: "Failed to generate prompt" },
      { status: 500 }
    );
  }
}
