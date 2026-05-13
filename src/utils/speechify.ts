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
  const utterance = new SpeechSynthesisUtterance(element.textContent || "");

  // Cancel any existing speech before starting new
  synthesis.cancel();
  CSS.highlights.clear();

  let didEnd = false;

  utterance.onboundary = (event) => {
    const startIndex = event.charIndex;
    const endIndex = event.charIndex + event.charLength;
    const wordRange = getWordRange(element, startIndex, endIndex - startIndex);
    const highlight = new Highlight(wordRange);
    CSS.highlights.set("speechify-word-highlight", highlight);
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
  const highlight = new Highlight(wholeElementRange);
  CSS.highlights.set("speechify-paragraph-highlight", highlight);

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
