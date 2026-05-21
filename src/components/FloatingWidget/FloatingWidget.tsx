import { useState, useCallback } from "react";
import { PlayButton } from "./PlayButton";
import { ProgressBar } from "./ProgressBar";
import { SpeedIndicator } from "./SpeedIndicator";
import { SpeakerIcon } from "./SpeakerIcon";
import { SpeedPanel } from "./SpeedPanel";

export function FloatingWidget() {
  const [expanded, setExpanded] = useState(false);
  const [speedPanelOpen, setSpeedPanelOpen] = useState(false);

  const handleMouseEnter = useCallback(() => {
    setExpanded(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (!speedPanelOpen) {
      setExpanded(false);
    }
  }, [speedPanelOpen]);

  const handleClick = useCallback(() => {
    if (speedPanelOpen) return;
    setExpanded((prev) => !prev);
  }, [speedPanelOpen]);

  const handleToggleSpeedPanel = useCallback(() => {
    setSpeedPanelOpen((prev) => !prev);
  }, []);

  const handleCloseSpeedPanel = useCallback(() => {
    setSpeedPanelOpen(false);
  }, []);

  return (
    <>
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
            <SpeedIndicator onTogglePanel={handleToggleSpeedPanel} />
          </div>
        )}
      </div>
      <SpeedPanel open={speedPanelOpen} onClose={handleCloseSpeedPanel} />
    </>
  );
}
