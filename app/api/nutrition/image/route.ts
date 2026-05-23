import { NextResponse, type NextRequest } from "next/server";
import { GeminiError, estimateNutrition } from "@/lib/gemini";

export const runtime = "nodejs";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

export async function POST(req: NextRequest) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data with an `image` field" },
      { status: 400 },
    );
  }

  const file = form.get("image");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "`image` field is required and must be a file" },
      { status: 400 },
    );
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "image is empty" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: `image exceeds ${MAX_BYTES} bytes` },
      { status: 413 },
    );
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      {
        error: `unsupported image type "${file.type}". Allowed: ${[...ALLOWED_MIME].join(", ")}`,
      },
      { status: 415 },
    );
  }

  const note = form.get("note");
  const noteText =
    typeof note === "string" && note.trim().length > 0
      ? note.trim().slice(0, 500)
      : null;

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");

  const promptText = noteText
    ? `Analyze this meal photo and estimate per-item nutrition for the portions visible. The user added this note: "${noteText}"`
    : "Analyze this meal photo and estimate per-item nutrition for the portions visible.";

  try {
    const result = await estimateNutrition([
      { text: promptText },
      { inlineData: { mimeType: file.type, data: base64 } },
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
