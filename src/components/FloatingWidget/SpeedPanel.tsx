import { useEffect, useRef, useCallback } from "react";
import {
  useSpeed,
  SPEED_PRESETS,
  type SpeedPreset,
} from "@/content/context/SpeedContext";

interface SpeedPanelProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function SpeedPanel({ open, onClose }: SpeedPanelProps) {
  const { speed, setSpeed, incrementSpeed, decrementSpeed } = useSpeed();
  const panelRef = useRef<HTMLDivElement>(null);

  const handleClose = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onClose();
    },
    [onClose]
  );

  // Click-outside detection
  // Note: We listen on the shadow DOM mount point since this runs inside
  // a closed Shadow DOM where document-level composedPath can't see our elements.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: PointerEvent) {
      const panel = panelRef.current;
      if (!panel) return;
      const target = e.target as Node;
      if (!panel.contains(target)) {
        onClose();
      }
    }

    // Get the root node (shadow root) to attach the listener within our DOM boundary
    const rootNode = panelRef.current?.getRootNode() as ShadowRoot | Document;
    rootNode?.addEventListener("pointerdown", handlePointerDown as EventListener, true);
    return () =>
      rootNode?.removeEventListener("pointerdown", handlePointerDown as EventListener, true);
  }, [open, onClose]);

  if (!open) return null;

  const handlePresetClick =
    (preset: SpeedPreset) => (e: React.MouseEvent) => {
      e.stopPropagation();
      setSpeed(preset);
    };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    incrementSpeed();
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    decrementSpeed();
  };

  const stopProp = (e: React.MouseEvent) => e.stopPropagation();

  const isAtMin = speed === SPEED_PRESETS[0];
  const isAtMax = speed === SPEED_PRESETS[SPEED_PRESETS.length - 1];

  return (
    <div
      ref={panelRef}
      className="speed-panel"
      onClick={stopProp}
      onMouseEnter={stopProp}
      onMouseLeave={stopProp}
      role="dialog"
      aria-label="Reading speed"
    >
      <div className="speed-panel-header">
        <span className="speed-panel-title">Speed</span>
        <button
          className="speed-panel-close"
          onClick={handleClose}
          aria-label="Close speed panel"
          type="button"
        >
          ×
        </button>
      </div>

      <div className="speed-panel-controls">
        <button
          className="speed-panel-btn"
          onClick={handleDecrement}
          disabled={isAtMin}
          aria-label="Decrease speed"
          type="button"
        >
          −
        </button>
        <span className="speed-panel-current">{speed}x</span>
        <button
          className="speed-panel-btn"
          onClick={handleIncrement}
          disabled={isAtMax}
          aria-label="Increase speed"
          type="button"
        >
          +
        </button>
      </div>

      <div className="speed-panel-divider" />

      <div className="speed-panel-presets">
        {SPEED_PRESETS.map((preset) => (
          <button
            key={preset}
            className="speed-panel-preset"
            data-active={preset === speed}
            onClick={handlePresetClick(preset)}
            aria-pressed={preset === speed}
            type="button"
          >
            {preset}x
          </button>
        ))}
      </div>
    </div>
  );
}
