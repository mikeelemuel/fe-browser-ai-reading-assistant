/**
 * Type declarations for the CSS Custom Highlight API.
 * https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API
 */

declare class Highlight {
  constructor(...ranges: Range[]);
}

interface HighlightRegistry {
  set(name: string, highlight: Highlight): void;
  get(name: string): Highlight | undefined;
  has(name: string): boolean;
  delete(name: string): boolean;
  clear(): void;
}

interface CSS {
  highlights: HighlightRegistry;
}
