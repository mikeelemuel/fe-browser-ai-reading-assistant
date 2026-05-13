import { useCallback, type CSSProperties } from "react";

type PlaybackState = "idle" | "playing" | "paused";

interface HoverPlayButtonProps {
  readonly element: HTMLElement;
  readonly top: number;
  readonly left: number;
  readonly heightOfFirstLine: number;
  readonly playbackState: PlaybackState;
  readonly onToggle: (element: HTMLElement) => void;
}

function PlayIcon() {
  return (
    <svg
      width="10"
      height="12"
      viewBox="0 0 10 12"
      fill="white"
      aria-hidden="true"
    >
      <path d="M1 0.5v11l8.5-5.5z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      width="10"
      height="12"
      viewBox="0 0 10 12"
      fill="white"
      aria-hidden="true"
    >
      <rect x="1" y="0.5" width="2.5" height="11" rx="0.5" />
      <rect x="6.5" y="0.5" width="2.5" height="11" rx="0.5" />
    </svg>
  );
}

function getAriaLabel(state: PlaybackState): string {
  switch (state) {
    case "idle":
      return "Read aloud";
    case "playing":
      return "Pause reading";
    case "paused":
      return "Resume reading";
  }
}

export function HoverPlayButton({
  element,
  top,
  left,
  heightOfFirstLine,
  playbackState,
  onToggle,
}: HoverPlayButtonProps) {
  const handleClick = useCallback(() => {
    onToggle(element);
  }, [element, onToggle]);

  const SIZE = 24;

  const style: CSSProperties = {
    position: "absolute",
    top: top + (heightOfFirstLine - SIZE) / 2,
    left: left - SIZE - 8,
    pointerEvents: "auto",
  };

  return (
    <button
      className="hover-play-button"
      style={style}
      onClick={handleClick}
      aria-label={getAriaLabel(playbackState)}
      data-state={playbackState}
      type="button"
    >
      {playbackState === "playing" ? <PauseIcon /> : <PlayIcon />}
    </button>
  );
}
