/** Three slow steam lines over a cup. CSS keyframes (transform + opacity only); hidden for reduced motion. */
export function Steam({ className = "" }: { className?: string }) {
  return (
    <svg width="44" height="52" viewBox="0 0 44 52" fill="none" aria-hidden="true" className={className}>
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
        <path className="steam-line" d="M13 22c-4-5 4-8 0-14" />
        <path className="steam-line" d="M22 22c-4-5 4-8 0-14" />
        <path className="steam-line" d="M31 22c-4-5 4-8 0-14" />
      </g>
      <path d="M6 28h28v5a12 12 0 0 1-12 12h-4A12 12 0 0 1 6 33v-5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M34 31h2.5a4.5 4.5 0 0 1 0 9H33" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
