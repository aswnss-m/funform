import { google } from "@ai-sdk/google";
import { generateText } from "ai";

export async function POST(req: Request) {
  const { fieldLabel, previousAnswers, formTitle } = await req.json();

  const context =
    previousAnswers && Object.keys(previousAnswers).length > 0
      ? `\nConversation so far: ${JSON.stringify(previousAnswers)}`
      : "";

  const prompt = `You're filling out a form called "${formTitle}" with someone in a real-time conversation.${context}

Now ask them for their "${fieldLabel}" — but make it feel human, like you're actually talking to them.

Rules:
- Write like a real person, not a form bot
- If there's prior context above, reference it naturally (e.g. use their name if you know it)
- Be warm but direct — no "Could you please" or "Would you mind"
- One sentence, short and punchy
- No filler openers like "Great!" or "Perfect!"

Return ONLY a raw JSON array of exactly 3 question variations. No markdown, no explanation.
Example: ["question 1", "question 2", "question 3"]`;

  const { text } = await generateText({
    model: google("gemini-2.0-flash"),
    prompt,
  });

  try {
    const cleaned = text.trim().replace(/^```json\s*|```$/g, "").trim();
    const questions = JSON.parse(cleaned);
    if (Array.isArray(questions) && questions.length >= 1) {
      return Response.json({ questions: questions.slice(0, 3) });
    }
  } catch {
    // fallback
  }

  return Response.json({ questions: [text.trim()] });
}
