"use client";

import { useEffect, useRef, useState } from "react";
import { lookupNutritionByImage } from "@/lib/nutritionClient";
import type { NutritionEstimate } from "@/lib/types";
import { ErrorMessage } from "./ErrorMessage";
import { EstimateResults } from "./EstimateResults";
import { Spinner } from "./Spinner";

type Status = "idle" | "loading" | "error";

const MAX_BYTES = 8 * 1024 * 1024;
const INPUT_ID = "meal-photo-input";

export function PhotoLookupPanel() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [estimate, setEstimate] = useState<NutritionEstimate | null>(null);
  const [notice, setNotice] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pickFile = (next: File | null) => {
    setEstimate(null);
    setNotice("");
    setError("");
    setStatus("idle");
    setPreviewFailed(false);
    if (next && next.size > MAX_BYTES) {
      setFile(null);
      setError("That image is larger than 8 MB. Please choose a smaller photo.");
      setStatus("error");
      return;
    }
    setFile(next);
  };

  const reset = () => {
    setFile(null);
    setEstimate(null);
    setError("");
    setStatus("idle");
    setPreviewFailed(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  // Clear the value at the start of every picker open, attached to the
  // <input>'s own onClick (not the label's). Putting this on the label
  // breaks Chrome's user-gesture chain and the file dialog silently
  // refuses to open. On the input itself, it runs inside the same gesture
  // frame that ultimately shows the dialog — and it still solves the
  // "re-selecting the same file doesn't fire onChange" problem.
  const onInputClick = (e: React.MouseEvent<HTMLInputElement>) => {
    (e.currentTarget as HTMLInputElement).value = "";
  };

  const submit = async () => {
    if (!file) return;
    setStatus("loading");
    setError("");
    setEstimate(null);
    setNotice("");
    try {
      const result = await lookupNutritionByImage(file);
      setEstimate(result);
      setStatus("idle");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not reach the AI service.",
      );
      setStatus("error");
    }
  };

  const handleAdded = (count: number) => {
    reset();
    setNotice(`Added ${count} ${count === 1 ? "item" : "items"} to your log.`);
  };

  return (
    <div className="space-y-3">
      {/* sr-only (not `hidden`) keeps the input in the layout/focus tree.
          Chromium has historically been flaky about firing a file picker
          on a `display: none` input from a label-click. */}
      <input
        ref={inputRef}
        id={INPUT_ID}
        type="file"
        accept="image/*"
        onClick={onInputClick}
        onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
        className="sr-only"
      />

      {!previewUrl && (
        <label
          htmlFor={INPUT_ID}
          className="group flex w-full cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-canvas py-12 text-ink-muted transition hover:border-forest hover:bg-surface hover:text-forest"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-9 w-9"
            aria-hidden="true"
          >
            <path
              d="M3 9a2 2 0 0 1 2-2h1.5l1-2h7l1 2H18a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          <span className="text-sm font-medium">
            Upload or take a photo of your meal
          </span>
          <span className="text-xs text-ink-soft">
            JPEG, PNG, WebP or HEIC · up to 8 MB
          </span>
        </label>
      )}

      {previewUrl && (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-2xl border border-line">
            {previewFailed ? (
              <div className="flex flex-col items-center justify-center gap-1 bg-surface-sunk py-12 text-center">
                <span className="text-sm font-medium text-ink">
                  Photo ready to analyze
                </span>
                <span className="px-4 text-xs text-ink-muted">
                  Your browser can&rsquo;t preview this image type, but AI can
                  still read it.
                </span>
              </div>
            ) : (
              // Plain <img>: next/image adds no value for an in-memory blob URL.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Meal preview"
                onError={() => setPreviewFailed(true)}
                className="max-h-72 w-full object-cover"
              />
            )}
            <label
              htmlFor={INPUT_ID}
              className="absolute right-2 top-2 cursor-pointer rounded-md bg-surface/95 px-2 py-1 text-xs font-medium text-ink shadow transition hover:bg-surface"
            >
              Change photo
            </label>
          </div>

          {!estimate && (
            <button
              type="button"
              onClick={submit}
              disabled={status === "loading"}
              className="w-full rounded-lg bg-ink px-3 py-2.5 text-sm font-medium text-canvas transition hover:bg-forest active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-line-strong disabled:text-ink-soft"
            >
              {status === "loading" ? "Analyzing…" : "Analyze photo with AI"}
            </button>
          )}
        </div>
      )}

      {status === "loading" && (
        <Spinner label="Identifying foods in your photo…" />
      )}

      {status === "error" && (
        <ErrorMessage message={error} onRetry={file ? submit : undefined} />
      )}

      {notice && (
        <p className="rounded-lg border border-forest-tint bg-forest-tint px-3 py-2 text-sm text-forest">
          {notice}
        </p>
      )}

      {estimate && (
        <EstimateResults estimate={estimate} onAdded={handleAdded} />
      )}
    </div>
  );
}
