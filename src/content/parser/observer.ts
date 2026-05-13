type InvalidateCallback = () => void;

/**
 * Creates a MutationObserver that watches for DOM changes and
 * calls the invalidate callback with a 500ms debounce.
 */
export function createParserObserver(onInvalidate: InvalidateCallback): MutationObserver {
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  const observer = new MutationObserver(() => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
      onInvalidate();
    }, 500);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  return observer;
}
