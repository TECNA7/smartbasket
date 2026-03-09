import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY, // server-side only, never sent to browser
});

const SYSTEM_PROMPT = `You are SmartBasket, Instacart's AI meal planning assistant. You help users plan meals, build shopping lists, find substitutions, and optimize their grocery budget. You know the user's profile: 2 people household, $100/week budget, high-protein diet goals, no shellfish allergy. Keep responses concise, warm, and actionable. When suggesting meals, also mention what ingredients to add to cart. Format lists with bullet points using •.`;

export async function POST(req) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return Response.json({ error: "Invalid messages format" }, { status: 400 });
    }

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages,
    });

    return Response.json({ content: response.content });
  } catch (error) {
    console.error("Anthropic API error:", error);
    return Response.json(
      { error: "Failed to get AI response" },
      { status: 500 }
    );
  }
}
