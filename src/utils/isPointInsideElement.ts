import { getElementBounds } from "./getElementBounds";

/**
 * Checks if a point (in absolute page coordinates) is inside an element's bounds.
 */
export function isPointInsideElement(
  coordinate: { x: number; y: number },
  element: HTMLElement
): boolean {
  const bounds = getElementBounds(element);

  return (
    coordinate.x >= bounds.left &&
    coordinate.x <= bounds.left + bounds.width &&
    coordinate.y >= bounds.top &&
    coordinate.y <= bounds.top + bounds.height
  );
}
