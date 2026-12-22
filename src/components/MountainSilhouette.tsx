// A stylized high-altitude skyline for the hero banner, standing in until a
// real photo of the view is set in site.ts (heroPhoto).
export function MountainSilhouette({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={className}
    >
      <circle cx="330" cy="70" r="16" className="fill-sand" />
      <path
        d="M0 160 L70 90 L120 140 L170 70 L230 150 L280 95 L340 150 L400 110 L400 200 L0 200 Z"
        className="fill-paper"
      />
      <path
        d="M0 190 L90 120 L150 170 L210 100 L260 180 L330 130 L400 175 L400 200 L0 200 Z"
        className="fill-timber"
      />
      <path
        d="M0 200 L60 165 L130 200 L190 150 L260 200 L320 160 L400 200 Z"
        className="fill-timber-dark"
      />
    </svg>
  );
}
