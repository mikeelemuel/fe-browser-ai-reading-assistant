import { Readability } from "@mozilla/readability";
import { IGNORE_LIST } from "./constants";

/**
 * Checks if an element contains readable text content,
 * excluding text inside ignored elements.
 */
function hasReadableText(element: HTMLElement): boolean {
  const nodes = Array.from(element.childNodes);
  for (const node of nodes) {
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
      return true;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      if (!IGNORE_LIST.includes(el.tagName as (typeof IGNORE_LIST)[number]) && hasReadableText(el)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Uses Mozilla Readability on a cloned document to identify the article container,
 * then maps it back to the live DOM using a data attribute marker.
 *
 * Returns the live DOM element that corresponds to the article root,
 * or null if Readability fails to identify content.
 */
function findArticleContainer(): HTMLElement | null {
  // Mark all elements in the live DOM with a unique identifier
  const MARKER_ATTR = "data-readability-id";
  const allElements = document.body.querySelectorAll("*");
  allElements.forEach((el, i) => {
    el.setAttribute(MARKER_ATTR, String(i));
  });

  try {
    // Clone the document for Readability (it modifies the DOM)
    const clone = document.cloneNode(true) as Document;

    const reader = new Readability(clone, {
      // Return the DOM element instead of innerHTML
      serializer: (el) => el as unknown as string,
      charThreshold: 0,
    });

    const article = reader.parse();

    if (!article?.content) {
      return null;
    }

    // The content is actually a DOM element (due to our serializer override)
    const articleRoot = article.content as unknown as HTMLElement;

    // Find the deepest marked element in the article root to identify
    // the corresponding live DOM container
    const markedChildren = articleRoot.querySelectorAll(`[${MARKER_ATTR}]`);
    if (markedChildren.length === 0) {
      return null;
    }

    // The article root itself should have a marker
    const articleMarker = articleRoot.getAttribute(MARKER_ATTR);
    if (articleMarker) {
      const liveElement = document.body.querySelector(
        `[${MARKER_ATTR}="${articleMarker}"]`
      );
      return liveElement as HTMLElement | null;
    }

    // Fallback: use the first marked child's parent in the live DOM
    const firstMarker = markedChildren[0].getAttribute(MARKER_ATTR);
    if (firstMarker) {
      const liveChild = document.body.querySelector(
        `[${MARKER_ATTR}="${firstMarker}"]`
      );
      return liveChild?.parentElement ?? null;
    }

    return null;
  } finally {
    // Clean up markers from the live DOM
    allElements.forEach((el) => {
      el.removeAttribute(MARKER_ATTR);
    });
  }
}

/**
 * Returns all top-level readable elements on the page in document order.
 *
 * Uses a hybrid approach:
 * 1. Mozilla Readability identifies the article container (scoping)
 * 2. Custom traversal finds individual readable elements within that container
 *
 * A top-level readable element is defined as:
 * 1. The text node contained in the element should not be empty
 * 2. The element should not be in the IGNORE_LIST
 * 3. The element should not be a child of another element that has only one child
 *    (promote the parent instead)
 * 4. A top-level readable element should not contain another top-level readable element
 */
export function getTopLevelReadableElements(): HTMLElement[] {
  // Use Readability to find the article scope, fall back to document.body
  const articleContainer = findArticleContainer() ?? document.body;

  const results: HTMLElement[] = [];

  const PROMOTED = 1;
  const COLLECTED = 2;

  /**
   * Walks the DOM tree.
   * Returns:
   *   0 (falsy) — no readable content here
   *   PROMOTED  — readable content exists but element was not collected (sole-child promotion)
   *   COLLECTED — this element or a descendant was collected into results
   */
  function walk(element: HTMLElement): number {
    // Skip ignored tags
    if (IGNORE_LIST.includes(element.tagName as (typeof IGNORE_LIST)[number])) return 0;

    // Skip elements with no readable text outside of ignored elements
    if (!hasReadableText(element)) return 0;

    // Inline elements (e.g. <a>, <code>, <strong>) are not top-level readable candidates
    const display = getComputedStyle(element).display;
    if (display === "inline" || display === "inline-block") return 0;

    // Check children for readable elements
    const children = Array.from(element.children) as HTMLElement[];
    const childResults = children.map((child) => walk(child));
    const hasCollectedChild = childResults.some((r) => r === COLLECTED);
    const hasPromotedChild = childResults.some((r) => r === PROMOTED);

    if (hasCollectedChild) {
      // Rule 4: contains already-collected descendants — not top-level itself
      return COLLECTED;
    }

    if (hasPromotedChild) {
      // A child was promoted to us. We should collect ourselves
      // unless we are also a sole child (promote further up)
      const parent = element.parentElement;
      if (parent && parent !== articleContainer && parent.children.length === 1) {
        return PROMOTED;
      }
      results.push(element);
      return COLLECTED;
    }

    // No readable children — this is a leaf-level readable element
    // Rule 3: if sole child, promote to parent
    const parent = element.parentElement;
    if (parent && parent !== articleContainer && parent.children.length === 1) {
      return PROMOTED;
    }

    results.push(element);
    return COLLECTED;
  }

  const children = Array.from(articleContainer.children) as HTMLElement[];
  children.forEach((child) => walk(child));

  return results;
}
