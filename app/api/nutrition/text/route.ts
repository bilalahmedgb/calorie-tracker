import { NextResponse, type NextRequest } from "next/server";
import { GeminiError, estimateNutrition } from "@/lib/gemini";

export const runtime = "nodejs";

const MAX_DESCRIPTION_CHARS = 2000;

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be JSON" },
      { status: 400 },
    );
  }

  const description =
    body && typeof body === "object" && "description" in body
      ? (body as { description: unknown }).description
      : undefined;

  if (typeof description !== "string" || description.trim().length === 0) {
    return NextResponse.json(
      { error: "`description` is required and must be a non-empty string" },
      { status: 400 },
    );
  }

  const trimmed = description.trim();
  if (trimmed.length > MAX_DESCRIPTION_CHARS) {
    return NextResponse.json(
      { error: `description exceeds ${MAX_DESCRIPTION_CHARS} characters` },
      { status: 400 },
    );
  }

  try {
    const result = await estimateNutrition([
      { text: `Meal description from the user:\n\n${trimmed}` },
    ]);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof GeminiError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
