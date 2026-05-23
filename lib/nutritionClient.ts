import type { NutritionEstimate } from "./types";

async function parseResponse(res: Response): Promise<NutritionEstimate> {
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      data && typeof data.error === "string"
        ? data.error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  if (!data || !Array.isArray(data.items)) {
    throw new Error("Unexpected response from the server.");
  }
  return data as NutritionEstimate;
}

export async function lookupNutritionByText(
  description: string,
): Promise<NutritionEstimate> {
  const res = await fetch("/api/nutrition/text", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description }),
  });
  return parseResponse(res);
}

export async function lookupNutritionByImage(
  image: File,
): Promise<NutritionEstimate> {
  const form = new FormData();
  form.append("image", image);
  const res = await fetch("/api/nutrition/image", {
    method: "POST",
    body: form,
  });
  return parseResponse(res);
}
