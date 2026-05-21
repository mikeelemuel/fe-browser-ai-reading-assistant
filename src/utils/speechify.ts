/**
 * Gets a DOM Range for a specific word within an element's text content.
 */
function getWordRange(
  element: Element,
  charIndex: number,
  charLength: number
): Range {
  const range = document.createRange();
  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT,
    null
  );

  let currentLength = 0;
  let foundStart = false;

  while (walker.nextNode()) {
    const textNode = walker.currentNode;
    const textLength = (textNode.textContent || "").length;

    if (!foundStart && currentLength + textLength >= charIndex) {
      range.setStart(textNode, charIndex - currentLength);
      foundStart = true;
    }

    if (foundStart && currentLength + textLength >= charIndex + charLength) {
      range.setEnd(textNode, charIndex + charLength - currentLength);
      break;
    }

    currentLength += textLength;
  }

  return range;
}

export interface SpeechifyController {
  /** Pause speech synthesis. Highlights remain visible. */
  readonly pause: () => void;
  /** Resume speech synthesis from where it was paused. */
  readonly resume: () => void;
  /** Cancel speech entirely and clear all highlights. */
  readonly cancel: () => void;
}

export interface SpeechifyOptions {
  /** Called when speech finishes naturally (not on pause or cancel). */
  readonly onEnd?: () => void;
  /** Called on each word boundary with the absolute charIndex and length. */
  readonly onBoundary?: (charIndex: number, charLength: number) => void;
  /** Speech rate. Default 1. Valid range: 0.1–10. */
  readonly rate?: number;
  /** Character offset to start speaking from. Default 0. */
  readonly startOffset?: number;
}

/**
 * Speaks the text content of an element using the Web Speech API.
 * Highlights the current word and full paragraph using the CSS Highlights API.
 * Returns a controller for pause/resume/cancel.
 *
 * Note: Chrome has a known bug where paused speech auto-resumes after ~15s.
 */
export function speechify(
  element: HTMLElement,
  options?: SpeechifyOptions
): SpeechifyController {
  const synthesis = window.speechSynthesis;
  const fullText = element.textContent || "";
  const startOffset = options?.startOffset ?? 0;
  const text = fullText.slice(startOffset);

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = options?.rate ?? 1;

  // Cancel any existing speech before starting new
  synthesis.cancel();
  CSS.highlights.clear();

  let didEnd = false;

  utterance.onboundary = (event) => {
    if (event.name !== "word") return;

    // Adjust charIndex back to full-text coordinates
    const absoluteCharIndex = event.charIndex + startOffset;
    const charLength = event.charLength;

    const wordRange = getWordRange(element, absoluteCharIndex, charLength);
    const highlight = new Highlight(wordRange);
    CSS.highlights.set("speechify-word-highlight", highlight);

    options?.onBoundary?.(absoluteCharIndex, charLength);
  };

  utterance.onend = () => {
    if (!didEnd) {
      didEnd = true;
      CSS.highlights.clear();
      options?.onEnd?.();
    }
  };

  // Highlight the full paragraph
  const wholeElementRange = document.createRange();
  wholeElementRange.selectNode(element);
  const paragraphHighlight = new Highlight(wholeElementRange);
  CSS.highlights.set("speechify-paragraph-highlight", paragraphHighlight);

  synthesis.speak(utterance);

  return {
    pause: () => {
      synthesis.pause();
    },
    resume: () => {
      synthesis.resume();
    },
    cancel: () => {
      didEnd = true;
      synthesis.cancel();
      CSS.highlights.clear();
    },
  };
}
