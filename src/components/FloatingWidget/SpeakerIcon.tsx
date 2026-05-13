export function SpeakerIcon() {
  return (
    <div className="speaker-icon">
      <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
        {/* Head */}
        <circle cx="16" cy="10" r="4" />
        {/* Body */}
        <path d="M10 24c0-3.3 2.7-6 6-6s6 2.7 6 6" />
        {/* Sound waves */}
        <path d="M24 8c1.5 1.5 2.5 3.5 2.5 6s-1 4.5-2.5 6" />
        <path d="M27 6c2 2 3.5 5 3.5 8.5s-1.5 6.5-3.5 8.5" />
      </svg>
    </div>
  );
}
