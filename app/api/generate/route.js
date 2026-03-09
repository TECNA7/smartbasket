import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req) {
  try {
    const { prompt, type } = await req.json();

    let userPrompt;
    if (type === "meal_plan") {
      userPrompt = `You are a meal planning assistant. Generate recipes based on this request: "${prompt}"

Return ONLY a valid JSON object with this exact structure, no markdown, no explanation:
{
  "recipes": [
    {
      "name": "Recipe Name",
      "description": "One sentence description",
      "time": "25 min",
      "calories": "450",
      "difficulty": "Easy",
      "baseServings": 2,
      "tags": ["High-Protein"],
      "ingredients": [
        {"name": "chicken breast", "amount": "2", "baseAmount": "2", "unit": "pieces", "isWhole": true},
        {"name": "olive oil", "amount": "2 tbsp", "baseAmount": "2", "unit": "tbsp", "isWhole": false}
      ]
    }
  ]
}
Generate 3 recipes. Keep tags to 1-2 words max. Keep ingredients to 6-10 per recipe.`;
    } else if (type === "single_meal") {
      userPrompt = `Suggest a single ${prompt}. Reply with ONLY the meal name, nothing else. Max 4 words.`;
    }

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: userPrompt }],
    });

    const text = response.content?.[0]?.text || "";

    if (type === "meal_plan") {
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      return Response.json(parsed);
    } else {
      return Response.json({ meal: text.trim() });
    }
  } catch (error) {
    console.error("Generate API error:", error);
    return Response.json({ error: "Failed to generate" }, { status: 500 });
  }
}
