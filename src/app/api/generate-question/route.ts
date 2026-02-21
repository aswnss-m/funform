import { google } from "@ai-sdk/google";
import { generateText } from "ai";

// Handles both valid JSON and the common failure case where the model wraps
// the form title in double-quotes inside the strings, breaking JSON.parse.
function extractQuestions(raw: string): string[] {
	const text = raw
		.trim()
		.replace(/^```(?:json)?\s*/i, "")
		.replace(/```\s*$/, "")
		.trim();

	// Happy path — valid JSON
	try {
		const parsed = JSON.parse(text);
		if (Array.isArray(parsed) && parsed.every((x) => typeof x === "string")) {
			return parsed.slice(0, 3).filter((s) => s.length > 0);
		}
	} catch {}

	// Fallback: split on the boundary between adjacent quoted array items.
	// e.g. `", "` reliably separates items even when internal quotes exist.
	const stripped = text.replace(/^\[/, "").replace(/\]$/, "").trim();
	const parts = stripped
		.split(/",\s*"/)
		.map((p) => p.replace(/^"/, "").replace(/"$/, "").trim())
		.filter((s) => s.length > 5);

	if (parts.length >= 1) return parts.slice(0, 3);

	return [];
}

export async function POST(req: Request) {
	const { fieldLabel, previousAnswers, formTitle } = await req.json();

	// previousAnswers is { "Field Label": "user answer" }
	const hasContext =
		previousAnswers && Object.keys(previousAnswers).length > 0;

	const contextBlock = hasContext
		? `\nWhat we know about this person so far:\n${Object.entries(
				previousAnswers as Record<string, string>,
			)
				.map(([label, val]) => `  - ${label}: ${val}`)
				.join("\n")}\n`
		: "";

	const nameHint = hasContext
		? `If you can find their name in the context above, use it naturally in at least one variation.`
		: `We don't know their name yet, so keep it general.`;

	const prompt = `You are collecting info through a casual conversation.
${contextBlock}
Ask for: ${fieldLabel}

${nameHint}

Write 3 completely different ways to ask this — like a real person texting, not a form.

Requirements:
- Each variation must feel distinctly different in personality:
    1. Playful or witty (light humor, casual)
    2. Warm and personal (genuine, friendly)
    3. Short and punchy (direct, no fluff)
- Never start with Great!, Perfect!, Awesome!, Sure!, or similar filler
- Never use Could you, Would you mind, Can you please
- Max one sentence each
- If you know their name, drop it in naturally (e.g. so John, — not John please provide)
- Reference previous answers naturally where it genuinely fits
- Do NOT include any quoted words or titles in your questions — write plain text only

Output ONLY a raw JSON array of exactly 3 strings. No markdown fences, no extra text.
["question one", "question two", "question three"]`;

	const { text } = await generateText({
		model: google("gemini-2.5-flash-lite"),
		prompt,
	});

	const questions = extractQuestions(text);
	if (questions.length > 0) {
		return Response.json({ questions });
	}

	return Response.json({ questions: [fieldLabel] });
}
