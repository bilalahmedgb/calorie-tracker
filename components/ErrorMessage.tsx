"use client";

export function ErrorMessage({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-tint bg-rose-tint/60 p-4 text-sm"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-rose text-[11px] font-medium text-canvas"
        >
          !
        </span>
        <div className="flex-1">
          <p className="font-medium text-rose">Something went wrong</p>
          <p className="mt-0.5 text-ink-muted">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 inline-flex items-center gap-1 rounded-md bg-rose px-3 py-1.5 text-xs font-medium text-canvas transition hover:opacity-90"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
