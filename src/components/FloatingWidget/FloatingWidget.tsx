import { useState, useCallback } from "react";
import { PlayButton } from "./PlayButton";
import { ProgressBar } from "./ProgressBar";
import { SpeedIndicator } from "./SpeedIndicator";
import { SpeakerIcon } from "./SpeakerIcon";

export function FloatingWidget() {
  const [expanded, setExpanded] = useState(false);

  const handleMouseEnter = useCallback(() => {
    setExpanded(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setExpanded(false);
  }, []);

  const handleClick = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);

  return (
    <div
      className="floating-widget"
      data-expanded={expanded}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      role="presentation"
    >
      <PlayButton />
      {expanded && (
        <div className="expanded-content">
          <ProgressBar />
          <SpeakerIcon />
          <SpeedIndicator />
        </div>
      )}
    </div>
  );
}
