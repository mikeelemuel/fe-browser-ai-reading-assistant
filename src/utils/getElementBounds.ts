export interface ElementBounds {
  readonly x: number;
  readonly y: number;
  readonly top: number;
  readonly left: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Gets absolute bounding box for an element (accounts for scroll position).
 */
export function getElementBounds(elem: HTMLElement): ElementBounds {
  const bounds = elem.getBoundingClientRect();
  const top = bounds.top + window.scrollY;
  const left = bounds.left + window.scrollX;

  return {
    x: left,
    y: top,
    top,
    left,
    width: bounds.width,
    height: bounds.height,
  };
}
