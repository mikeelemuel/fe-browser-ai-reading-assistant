import { useCallback, useState, useRef, useEffect } from "react";
import { useHoveredParagraphCoordinate } from "@/content/hooks/useHoveredParagraphCoordinate";
import { useParserQuery } from "@/content/parser";
import { speechify } from "@/utils/speechify";
import type { SpeechifyController } from "@/utils/speechify";
import { useSpeed } from "@/content/context/SpeedContext";
import { HoverPlayButton } from "./HoverPlayButton";

type PlaybackState = "idle" | "playing" | "paused";

/**
 * Orchestrator component for the hover player feature.
 * Manages the play/pause state machine and decides button positioning.
 */
export function HoverPlayer() {
  const { data: parsedElements } = useParserQuery();
  const elements = parsedElements ?? [];
  const { speed } = useSpeed();

  const hoveredInfo = useHoveredParagraphCoordinate(elements);

  const [playbackState, setPlaybackState] = useState<PlaybackState>("idle");
  const controllerRef = useRef<SpeechifyController | null>(null);
  const activeElementRef = useRef<HTMLElement | null>(null);
  const charIndexRef = useRef<number>(0);
  const prevSpeedRef = useRef<number>(speed);

  const handleBoundary = useCallback(
    (charIndex: number) => {
      charIndexRef.current = charIndex;
    },
    []
  );

  const handleEnd = useCallback(() => {
    setPlaybackState("idle");
    controllerRef.current = null;
    activeElementRef.current = null;
    charIndexRef.current = 0;
  }, []);

  // React to speed changes during playback
  useEffect(() => {
    if (prevSpeedRef.current === speed) return;
    prevSpeedRef.current = speed;

    if (playbackState !== "playing") return;
    if (!activeElementRef.current) return;

    // Cancel current utterance and restart from last known position
    controllerRef.current?.cancel();
    const controller = speechify(activeElementRef.current, {
      rate: speed,
      startOffset: charIndexRef.current,
      onEnd: handleEnd,
      onBoundary: handleBoundary,
    });
    controllerRef.current = controller;
  }, [speed, playbackState, handleEnd, handleBoundary]);

  const handleToggle = useCallback(
    (element: HTMLElement) => {
      if (playbackState === "idle") {
        charIndexRef.current = 0;
        const controller = speechify(element, {
          rate: speed,
          onEnd: handleEnd,
          onBoundary: handleBoundary,
        });
        controllerRef.current = controller;
        activeElementRef.current = element;
        setPlaybackState("playing");
        return;
      }

      if (playbackState === "playing") {
        if (element === activeElementRef.current) {
          controllerRef.current?.pause();
          setPlaybackState("paused");
        } else {
          controllerRef.current?.cancel();
          charIndexRef.current = 0;
          const controller = speechify(element, {
            rate: speed,
            onEnd: handleEnd,
            onBoundary: handleBoundary,
          });
          controllerRef.current = controller;
          activeElementRef.current = element;
          setPlaybackState("playing");
        }
        return;
      }

      if (playbackState === "paused") {
        if (element === activeElementRef.current) {
          controllerRef.current?.resume();
          setPlaybackState("playing");
        } else {
          controllerRef.current?.cancel();
          charIndexRef.current = 0;
          const controller = speechify(element, {
            rate: speed,
            onEnd: handleEnd,
            onBoundary: handleBoundary,
          });
          controllerRef.current = controller;
          activeElementRef.current = element;
          setPlaybackState("playing");
        }
        return;
      }
    },
    [playbackState, speed, handleEnd, handleBoundary]
  );

  return (
    <>
      {hoveredInfo && (
        <HoverPlayButton
          element={hoveredInfo.element}
          top={hoveredInfo.top}
          left={hoveredInfo.left}
          heightOfFirstLine={hoveredInfo.heightOfFirstLine}
          playbackState={
            hoveredInfo.element === activeElementRef.current
              ? playbackState
              : "idle"
          }
          onToggle={handleToggle}
        />
      )}
    </>
  );
}
