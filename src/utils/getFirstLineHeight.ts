/**
 * Returns the font size of the first line of text in an element.
 * Used to vertically center the hover player button on the first line.
 */
export function getLineHeightOfFirstLine(element: HTMLElement): number {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();

  while (node && !node.textContent?.trim()) {
    node = walker.nextNode();
  }

  const parent = (node?.parentElement ?? element) as HTMLElement;
  return parseFloat(getComputedStyle(parent).fontSize);
}
