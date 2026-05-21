import { useCallback } from "react";
import { useSpeed } from "@/content/context/SpeedContext";

interface SpeedIndicatorProps {
  readonly onTogglePanel: () => void;
}

export function SpeedIndicator({ onTogglePanel }: SpeedIndicatorProps) {
  const { speed } = useSpeed();

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onTogglePanel();
    },
    [onTogglePanel]
  );

  return (
    <span
      className="speed-indicator"
      onClick={handleClick}
      role="button"
      aria-label={`Speed: ${speed}x. Click to change.`}
      tabIndex={0}
    >
      {speed}x
    </span>
  );
}
