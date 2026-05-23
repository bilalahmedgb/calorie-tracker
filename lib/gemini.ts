import type {
  DailyTotals,
  EstimatedFood,
  NutritionEstimate,
} from "./types";

const MODEL = "gemini-2.5-flash-lite";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const SYSTEM_INSTRUCTION = `You are a nutrition analysis assistant for a calorie tracking app.

Given a meal description or a photo of a meal, identify each distinct food item and estimate its nutrition for the portion described or visible.

Rules:
- Calories are kcal. Protein, carbs, and fat are grams. All numbers are per the portion (not per 100g).
- Pick a realistic portion. If the input is vague ("rice"), assume a common single serving and lower the confidence.
- "servingSize" must be a short human-readable phrase the user can verify, e.g. "1 cup (158g)", "1 medium breast (~170g)", "1 slice".
- "confidence" is "high" when the item and portion are clear, "medium" for typical ambiguity, "low" when you are largely guessing (e.g. unidentifiable sauce, blurry photo).
- Use "notes" only for important caveats (e.g. "assumed grilled, not fried"); leave it empty otherwise.
- If no food can be identified, return an empty items array.`;

const NUTRITION_SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          calories: { type: "number" },
          protein: { type: "number" },
          carbs: { type: "number" },
          fat: { type: "number" },
          servingSize: { type: "string" },
          confidence: { type: "string", enum: ["low", "medium", "high"] },
        },
        required: [
          "name",
          "calories",
          "protein",
          "carbs",
          "fat",
          "servingSize",
          "confidence",
        ],
      },
    },
    notes: { type: "string" },
  },
  required: ["items"],
} as const;

export type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

export class GeminiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "GeminiError";
  }
}

export async function estimateNutrition(
  parts: GeminiPart[],
): Promise<NutritionEstimate> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError("GEMINI_API_KEY is not configured on the server");
  }

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: NUTRITION_SCHEMA,
        temperature: 0.2,
      },
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new GeminiError(
      `Gemini API error (${res.status}): ${detail || res.statusText}`,
      res.status,
    );
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
    promptFeedback?: { blockReason?: string };
  };

  if (data.promptFeedback?.blockReason) {
    throw new GeminiError(
      `Request blocked by Gemini: ${data.promptFeedback.blockReason}`,
    );
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new GeminiError("Gemini returned no content");
  }

  let parsed: { items?: EstimatedFood[]; notes?: string };
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new GeminiError("Gemini returned non-JSON output");
  }

  const items = (parsed.items ?? []).map((it) => ({
    name: String(it.name),
    calories: Math.max(0, round1(Number(it.calories) || 0)),
    protein: Math.max(0, round1(Number(it.protein) || 0)),
    carbs: Math.max(0, round1(Number(it.carbs) || 0)),
    fat: Math.max(0, round1(Number(it.fat) || 0)),
    servingSize: String(it.servingSize),
    confidence: it.confidence,
  }));

  const totals = items.reduce<DailyTotals>(
    (acc, item) => ({
      calories: round1(acc.calories + item.calories),
      protein: round1(acc.protein + item.protein),
      carbs: round1(acc.carbs + item.carbs),
      fat: round1(acc.fat + item.fat),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  return { items, totals, notes: parsed.notes };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
