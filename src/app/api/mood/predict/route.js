import { NextResponse } from "next/server";
import { predictMood } from "@/lib/openai";

export async function POST(request) {
  try {
    const { moodHistory } = await request.json();

    if (!moodHistory || !Array.isArray(moodHistory) || moodHistory.length < 3) {
      return NextResponse.json(
        { error: "At least 3 mood entries are required for prediction" },
        { status: 400 }
      );
    }

    const prediction = await predictMood(moodHistory);

    return NextResponse.json(prediction);
  } catch (error) {
    console.error("Mood prediction error:", error);
    return NextResponse.json(
      { error: "Failed to predict mood" },
      { status: 500 }
    );
  }
}
