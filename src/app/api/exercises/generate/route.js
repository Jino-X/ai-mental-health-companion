import { NextResponse } from "next/server";
import { generateTherapyExercise } from "@/lib/openai";

export async function POST(request) {
  try {
    const { type, mood } = await request.json();

    if (!type) {
      return NextResponse.json(
        { error: "Exercise type is required" },
        { status: 400 }
      );
    }

    const exercise = await generateTherapyExercise(type, mood || "neutral");

    return NextResponse.json(exercise);
  } catch (error) {
    console.error("Exercise generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate exercise" },
      { status: 500 }
    );
  }
}
