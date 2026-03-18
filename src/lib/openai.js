import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function analyzeEmotion(text) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are an emotion analysis expert. Analyze the emotional content of the user's text and respond with a JSON object containing:
        - primaryEmotion: one of (happy, calm, anxious, sad, angry, neutral)
        - intensity: a number from 1-10
        - emotions: an array of detected emotions with their percentages
        - summary: a brief empathetic summary of their emotional state
        Only respond with valid JSON, no markdown.`,
      },
      {
        role: "user",
        content: text,
      },
    ],
    temperature: 0.7,
  });

  return JSON.parse(response.choices[0].message.content);
}

export async function generateJournalPrompt(mood, recentEntries = []) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a compassionate mental health journaling assistant. Generate a thoughtful, personalized journaling prompt based on the user's current mood and recent journal entries. The prompt should encourage self-reflection and emotional processing. Keep it warm and supportive.`,
      },
      {
        role: "user",
        content: `Current mood: ${mood}\nRecent entries summary: ${recentEntries.slice(0, 3).join(", ") || "No recent entries"}`,
      },
    ],
    temperature: 0.8,
  });

  return response.choices[0].message.content;
}

export async function chatWithCompanion(messages, userContext = {}) {
  const systemPrompt = `You are MindfulAI, a compassionate and supportive AI mental health companion. Your role is to:
- Provide emotional support and active listening
- Help users process their feelings
- Suggest healthy coping strategies
- Encourage professional help when appropriate
- Never diagnose or prescribe medication
- Be warm, empathetic, and non-judgmental

User context:
- Current mood: ${userContext.mood || "unknown"}
- Recent mood trend: ${userContext.moodTrend || "stable"}

Important: If the user expresses thoughts of self-harm or suicide, gently encourage them to reach out to a crisis helpline and provide the number 988 (Suicide & Crisis Lifeline in the US).`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      ...messages,
    ],
    temperature: 0.8,
    max_tokens: 500,
  });

  return response.choices[0].message.content;
}

export async function generateTherapyExercise(type, mood) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a mental health therapy exercise guide. Generate a detailed, step-by-step ${type} exercise appropriate for someone feeling ${mood}. Include:
        - Exercise name
        - Duration (in minutes)
        - Step-by-step instructions
        - Expected benefits
        Format as JSON with fields: name, duration, steps (array), benefits (array)
        Only respond with valid JSON, no markdown.`,
      },
      {
        role: "user",
        content: `Generate a ${type} exercise for someone feeling ${mood}`,
      },
    ],
    temperature: 0.7,
  });

  return JSON.parse(response.choices[0].message.content);
}

export async function predictMood(moodHistory) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a mood pattern analyst. Based on the user's mood history, predict their likely mood for the next few days and provide insights. Respond with JSON containing:
        - prediction: predicted mood for tomorrow
        - confidence: percentage confidence
        - trend: "improving", "declining", or "stable"
        - insights: array of observations about their mood patterns
        - suggestions: array of actionable suggestions
        Only respond with valid JSON, no markdown.`,
      },
      {
        role: "user",
        content: `Mood history (most recent first): ${JSON.stringify(moodHistory)}`,
      },
    ],
    temperature: 0.7,
  });

  return JSON.parse(response.choices[0].message.content);
}

export default openai;
