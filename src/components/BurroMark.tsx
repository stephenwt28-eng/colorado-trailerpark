// The 211 Monroe burro logo. Decorative, so screen readers skip it.
export function BurroMark({ className = "" }: { className?: string }) {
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
      <path d="M16 20 Q16 17 20 17 L44 17 Q47 17 47 21 L47 30 Q47 33 44 33 L19 33 Q16 33 16 30 Z" />
      <path d="M20 33 L20 44 M26 33 L26 44 M38 33 L38 44 M44 33 L44 44" />
      <path d="M45 19 L51 11" />
      <path d="M50 9 L60 13 L58 18 L50 15 Z" />
      <path d="M52 10 L50 2 M55 11 L56 3" />
      <path d="M16 20 L11 29" />
    </svg>
  );
}
