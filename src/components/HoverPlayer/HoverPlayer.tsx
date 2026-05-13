import { useCallback, useState, useRef } from "react";
import { useHoveredParagraphCoordinate } from "@/content/hooks/useHoveredParagraphCoordinate";
import { useParserQuery } from "@/content/parser";
import { speechify } from "@/utils/speechify";
import type { SpeechifyController } from "@/utils/speechify";
import { HoverPlayButton } from "./HoverPlayButton";

type PlaybackState = "idle" | "playing" | "paused";

/**
 * Orchestrator component for the hover player feature.
 * Manages the play/pause state machine and decides button positioning.
 */
export function HoverPlayer() {
  const { data: parsedElements } = useParserQuery();
  const elements = parsedElements ?? [];

  const hoveredInfo = useHoveredParagraphCoordinate(elements);

  const [playbackState, setPlaybackState] = useState<PlaybackState>("idle");
  const controllerRef = useRef<SpeechifyController | null>(null);
  const activeElementRef = useRef<HTMLElement | null>(null);

  const handleEnd = useCallback(() => {
    setPlaybackState("idle");
    controllerRef.current = null;
    activeElementRef.current = null;
  }, []);

  const handleToggle = useCallback(
    (element: HTMLElement) => {
      if (playbackState === "idle") {
        const controller = speechify(element, { onEnd: handleEnd });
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
          const controller = speechify(element, { onEnd: handleEnd });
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
          const controller = speechify(element, { onEnd: handleEnd });
          controllerRef.current = controller;
          activeElementRef.current = element;
          setPlaybackState("playing");
        }
        return;
      }
    },
    [playbackState, handleEnd]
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
