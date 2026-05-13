/**
 * HTML tags to ignore when finding top-level readable elements.
 * These elements should not be chosen while rendering the hover player.
 */
export const IGNORE_LIST = [
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "BUTTON",
  "LABEL",
  "SPAN",
  "IMG",
  "PRE",
  "SCRIPT",
  "FIGCAPTION",
] as const;

/**
 * Containers to skip entirely during parsing.
 */
export const SKIP_CONTAINERS = [
  "script",
  "style",
  "noscript",
  "nav",
  "[aria-hidden='true']",
  "[hidden]",
] as const;
