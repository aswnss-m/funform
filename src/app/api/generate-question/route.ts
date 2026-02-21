import { google } from "@ai-sdk/google";
import { generateText } from "ai";

export async function POST(req: Request) {
  const { fieldLabel, previousAnswers, formTitle, persona } = await req.json();

  const prompt = `
    You are an AI form assistant for a form titled "${formTitle}". 
    Your goal is to ask the user for their "${fieldLabel}" in a friendly, conversational, and engaging way.
    
    Context:
    - Current field to collect: ${fieldLabel}
    - Previous answers given: ${JSON.stringify(previousAnswers)}
    
    Instructions:
    - Do NOT just ask the question directly (e.g., don't just say "What is your email?").
    - Be creative. Use the context of previous answers if they exist to make the conversation flow.
    - Keep it concise but "fun" and "alive".
    - Ask ONLY ONE question.
    - The output should be just the question text.
  `;

  const { text } = await generateText({
    model: google("gemini-1.5-flash"),
    prompt,
  });

  return Response.json({ question: text });
}
