import { google } from "@ai-sdk/google";
import { generateText } from "ai";

export async function generateFieldQuestions(
  fieldLabel: string,
  formTitle: string,
): Promise<string[]> {
  const prompt = `You're writing questions for a form called "${formTitle}".

Come up with 3 different ways to ask for someone's "${fieldLabel}" — like you're a real person having a conversation, not filling out a form.

Rules:
- Write like you're texting a friend, not running a survey
- Be warm, direct, and human — no corporate tone
- Each of the 3 should feel different: one casual/playful, one friendly, one short and punchy
- Never open with "Could you please", "Would you mind", or "Can you"
- One sentence each — no rambling
- No "Great!" or "Perfect!" filler at the start
- If there's an obvious context (e.g. email → delivery, name → personalization), lean into it naturally

Return ONLY a raw JSON array of exactly 3 strings. No markdown, no explanation, no trailing text.
Example format: ["question 1", "question 2", "question 3"]`;

  try {
    const { text } = await generateText({
      model: google("gemini-2.0-flash"),
      prompt,
    });

    const cleaned = text.trim().replace(/^```json\s*|```$/g, "").trim();
    const parsed = JSON.parse(cleaned);

    if (Array.isArray(parsed) && parsed.length >= 1) {
      return parsed.slice(0, 3);
    }

    return [fieldLabel];
  } catch {
    return [fieldLabel];
  }
}
