"use client";

import { useMemo } from "react";

type Status = "under" | "close" | "over";

export function statusFor(value: number, goal: number): Status {
  if (goal <= 0) return "under";
  const ratio = value / goal;
  if (ratio > 1) return "over";
  if (ratio >= 0.8) return "close";
  return "under";
}

const STROKES: Record<Status, string> = {
  under: "var(--color-forest)",
  close: "var(--color-amber)",
  over: "var(--color-terracotta)",
};

/**
 * Circular progress for the day's calories. Track is a thin sunken ring;
 * the arc fills with the status hue. The percent number is rendered inside.
 * We cap the arc at 100% — going over reads as the overshoot pip + a rose
 * percent label, never an arc that loops back over itself.
 */
export function CalorieRing({
  value,
  goal,
  size = 184,
  stroke = 12,
}: {
  value: number;
  goal: number;
  size?: number;
  stroke?: number;
}) {
  const status = statusFor(value, goal);
  const fill = STROKES[status];

  const radius = (size - stroke) / 2;
  const circumference = useMemo(() => 2 * Math.PI * radius, [radius]);

  const ratio = goal > 0 ? value / goal : 0;
  const arcRatio = Math.min(1, ratio);
  const dashOffset = circumference * (1 - arcRatio);
  const percent = Math.round(ratio * 100);

  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${percent}% of daily calorie goal`}
    >
      {/* Soft glow behind the ring — pure atmosphere. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full opacity-50 blur-2xl"
        style={{
          background: `radial-gradient(closest-side, ${fill}22, transparent 70%)`,
        }}
      />
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-line)"
          strokeWidth={stroke}
        />
        {/* Tick marks at quarters — a small editorial detail. */}
        {[0, 1, 2, 3].map((i) => {
          const angle = (i / 4) * 2 * Math.PI;
          const x1 = size / 2 + (radius - stroke / 2 - 1) * Math.cos(angle);
          const y1 = size / 2 + (radius - stroke / 2 - 1) * Math.sin(angle);
          const x2 = size / 2 + (radius + stroke / 2 + 1) * Math.cos(angle);
          const y2 = size / 2 + (radius + stroke / 2 + 1) * Math.sin(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--color-line-strong)"
              strokeWidth={1}
              strokeLinecap="round"
            />
          );
        })}
        {/* Filled arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={fill}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition:
              "stroke-dashoffset 700ms cubic-bezier(0.2, 0.7, 0.2, 1), stroke 240ms ease",
          }}
        />
        {/* Overshoot pip — surfaces "went over" without breaking the ring. */}
        {status === "over" && (
          <circle
            cx={size / 2}
            cy={stroke / 2}
            r={stroke * 0.55}
            fill="var(--color-rose)"
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p
            className="numeric-display text-4xl text-ink"
            style={{
              color: status === "over" ? "var(--color-rose)" : undefined,
            }}
          >
            {percent}%
          </p>
          <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-ink-soft">
            of goal
          </p>
        </div>
      </div>
    </div>
  );
}
