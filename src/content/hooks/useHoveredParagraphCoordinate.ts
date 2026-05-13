import { useState, useEffect, useRef } from "react";
import { getLineHeightOfFirstLine } from "@/utils/getFirstLineHeight";

export interface HoveredElementInfo {
  readonly element: HTMLElement;
  readonly top: number;
  readonly left: number;
  readonly heightOfFirstLine: number;
}

/** Left margin (px) beyond the element's left edge that still counts as "hovering". */
const LEFT_MARGIN_PX = 40;

/**
 * Returns document-absolute coordinates for an element.
 */
function getAbsoluteBounds(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  return {
    top: rect.top + window.scrollY,
    left: rect.left + window.scrollX,
    width: rect.width,
    height: rect.height,
  };
}

/**
 * Checks if a viewport-relative point (clientX/clientY) is inside an element's
 * extended hit area — the element bounds plus a left margin for the play button zone.
 */
function isPointInExtendedBounds(
  point: { x: number; y: number },
  el: HTMLElement
): boolean {
  const rect = el.getBoundingClientRect();
  return (
    point.x >= rect.left - LEFT_MARGIN_PX &&
    point.x <= rect.left + rect.width &&
    point.y >= rect.top &&
    point.y <= rect.top + rect.height
  );
}

/**
 * Tracks which parsed element the user is hovering over.
 * The hit area extends LEFT_MARGIN_PX to the left of each element so the
 * play button remains visible when the cursor is in the gutter area.
 * Returns null when no element is hovered.
 *
 * Note: Attaches listener to `window` (not `document`) for Shadow DOM compatibility.
 */
export function useHoveredParagraphCoordinate(
  parsedElements: HTMLElement[]
): HoveredElementInfo | null {
  const [hoveredInfo, setHoveredInfo] = useState<HoveredElementInfo | null>(
    null
  );
  const isHoveringPlayerRef = useRef(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // If hovering the player button, preserve current state
      if (isHoveringPlayerRef.current) return;

      // Use clientX/clientY (viewport-relative) for hit testing
      const point = { x: e.clientX, y: e.clientY };
      const hovered = parsedElements.find((el) =>
        isPointInExtendedBounds(point, el)
      );

      if (hovered) {
        const bounds = getAbsoluteBounds(hovered);
        setHoveredInfo({
          element: hovered,
          top: bounds.top,
          left: bounds.left,
          heightOfFirstLine: getLineHeightOfFirstLine(hovered),
        });
      } else {
        setHoveredInfo(null);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [parsedElements]);

  return hoveredInfo;
}
