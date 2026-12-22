// Simple line-art stand-ins for the Leadville heritage photos, in the same
// style as BurroMark, until real historical photos are set in site.ts.

export function PickaxeMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M32 6 L26 34" />
      <path d="M20 34 Q20 44 32 44 Q44 44 38 34 Z" />
      <path d="M12 44 Q16 38 22 44" />
      <path d="M34 44 Q40 38 46 44" />
    </svg>
  );
}

export function StreetMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M10 18 L10 10 L54 10 L54 18" />
      <path d="M14 42 L14 18 L50 18 L50 42" />
      <path d="M18 22 L18 28 L24 28 L24 22 Z" />
      <path d="M40 22 L40 28 L46 28 L46 22 Z" />
      <path d="M28 42 L28 30 L36 30 L36 42" />
    </svg>
  );
}
