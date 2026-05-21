---
inclusion: auto
description: Project-specific patterns, preferences, and lessons learned over time (user-editable)
---

# Lessons Learned

This file captures project-specific patterns, coding preferences, common pitfalls, and architectural decisions that emerge during development. It serves as a workaround for continuous learning by allowing you to document patterns manually.

**How to use this file:**
1. The `extract-patterns` hook will suggest patterns after agent sessions
2. Review suggestions and add genuinely useful patterns below
3. Edit this file directly to capture team conventions
4. Keep it focused on project-specific insights, not general best practices

---

## Project-Specific Patterns

*Document patterns unique to this project that the team should follow.*

### Example: API Error Handling
```typescript
// Always use our custom ApiError class for consistent error responses
throw new ApiError(404, 'Resource not found', { resourceId });
```

---

## Code Style Preferences

*Document team preferences that go beyond standard linting rules.*

### Example: Import Organization
```typescript
// Group imports: external, internal, types
import { useState } from 'react';
import { Button } from '@/components/ui';
import type { User } from '@/types';
```

---

## Kiro Hooks

### `install.sh` is additive-only — it won't update existing installations
The installer skips any file that already exists in the target (`if [ ! -f ... ]`). Running it against a folder that already has `.kiro/` will not overwrite or update hooks, agents, or steering files. To push updates to an existing project, manually copy the changed files or remove the target files first before re-running the installer.

### README.md mirrors hook configurations — keep them in sync
The hooks table and Example 5 in README.md document the action type (`runCommand` vs `askAgent`) and behavior of each hook. When changing a hook's `then.type` or behavior, update both the hook file and the corresponding README entries to avoid misleading documentation.

### Prefer `askAgent` over `runCommand` for file-event hooks
`runCommand` hooks on `fileEdited` or `fileCreated` events spawn a new terminal session every time they fire, creating friction. Use `askAgent` instead so the agent handles the task inline. Reserve `runCommand` for `userTriggered` hooks where a manual, isolated terminal run is intentional (e.g., `quality-gate`).

---

## Common Pitfalls

*Document mistakes that have been made and how to avoid them.*

### Content scripts persist in open tabs after extension reload
Reloading the extension at `chrome://extensions` only affects **new** page loads. Already-open tabs keep the old injected content script in memory. After `pnpm build` + extension reload, you must **hard refresh the page** (`Cmd+Shift+R`) to pick up the new bundle. This is the most common reason "my changes aren't showing up."

### TypeScript 6+ removed `baseUrl` — use `paths` without it
TypeScript 6 deprecated `baseUrl` in tsconfig. Using it causes a build error. For path aliases like `@/*`, just use `"paths": { "@/*": ["./src/*"] }` without `baseUrl`. Vite's `resolve.alias` handles the actual resolution at build time.

### `NodeListOf<ChildNode>` is not directly iterable in strict TS
In TypeScript with `"lib": ["ES2023", "DOM"]`, `element.childNodes` doesn't satisfy `[Symbol.iterator]()` for `for...of`. Always use `Array.from(element.childNodes)` before iterating. Same applies to other `NodeListOf` and `HTMLCollectionOf` types.

---

## Architecture Decisions

*Document key architectural decisions and their rationale.*

### Overlay UI: Use `id` sentinel + `pointer-events: auto` for interactive elements in `pointer-events: none` containers
- **Pattern**: The content script overlay is `pointer-events: none`. Any interactive element (buttons, inputs) inside it needs `pointer-events: auto` explicitly.
- **Hover dismissal**: When a hover-triggered UI element appears, the hover detection hook must skip dismissal when the cursor moves over the UI itself. Use a sentinel `id` (e.g., `id="hover-player"`) and check `target?.closest("#hover-player")` in the mousemove handler to short-circuit.
- **Event listeners**: Attach global listeners to `window` (not `document`) so they work across Shadow DOM boundaries and tests pass correctly.
- **Positioning**: Use `window.scrollY/scrollX` offsets (via `getElementBounds`) for absolute positioning within the fixed overlay — the overlay's `top: 0` maps absolute page coordinates correctly.

### `document.elementFromPoint` cannot see inside closed Shadow DOM
When using `document.elementFromPoint()` to detect hover over elements rendered inside the closed Shadow DOM, it returns the **host element** (`#speechy-ai-root`), not the internal elements (like `#hover-player`). To detect hover over Shadow DOM UI, check for the host element instead: `target?.id === "speechy-ai-root"`. This affects any sentinel-based hover persistence logic.

### `position: fixed` containers need viewport-relative coordinates
When positioning elements inside the Shadow DOM overlay (which uses `position: fixed; top: 0; left: 0`), use `getBoundingClientRect()` directly for viewport-relative coordinates. Do NOT use `getElementBounds()` (which adds `scrollY/scrollX`) — those absolute page coordinates will be offset by the scroll amount inside a fixed container. Use `position: fixed` on child elements too, since the Shadow DOM boundary resets the containing block.

### Chrome Extension UI: Content Script + Shadow DOM (not Side Panel API)
- **Decision**: Use content script injection with closed Shadow DOM for all persistent page UI (floating widget, side panel)
- **Rationale**: Chrome's popup position is uncontrollable, and the Side Panel API can't render small floating widgets or stay visible without user interaction. Content scripts with Shadow DOM give full positioning control and style isolation.
- **Key constraints**:
  - Content scripts require IIFE format (no ES modules) — use multi-pass Vite build with `BUILD_TARGET` env var
  - Shadow DOM must be `closed` to prevent host page JS from tampering
  - Use `z-index: 2147483647` + `pointer-events: none` on container, `auto` on interactive elements
  - CSS must be inlined into the JS bundle (content scripts can't load separate CSS files)
  - State sharing between popup and content script uses `chrome.storage.local` + `chrome.storage.onChanged` listeners (different JS contexts, no shared memory)

### Multi-Entry Vite Build for Chrome Extensions
- **Decision**: Use `BUILD_TARGET` environment variable to produce separate IIFE bundles per entry point
- **Rationale**: `@crxjs/vite-plugin` has unreliable support for Vite 8. Manual multi-pass is more predictable.
- **Build order**: popup (emptyOutDir: true) → content (emptyOutDir: false) → background (emptyOutDir: false) → copy static assets

### Web Speech API: Mid-speech property changes require cancel+restart with charIndex offset
- **Pattern**: `SpeechSynthesisUtterance` properties (`rate`, `pitch`, `voice`) cannot be changed after `speak()` is called. To modify mid-speech:
  1. Track `charIndex` via `onboundary` events into a ref
  2. `cancel()` current utterance → create new utterance with `text.slice(charIndex)` → set new properties → `speak()`
  3. Offset all subsequent `onboundary` event indices by `startOffset` to maintain absolute text coordinates for CSS Highlights
- **Edge case**: If `onboundary` never fires (some voices skip it), `charIndex` stays 0 and restart begins from the start — acceptable degradation.
- **Chrome quirk**: Add a guard `if (event.name !== "word") return` in `onboundary` to filter out sentence-level boundary events that some voices emit.

### Sibling component communication: React Context at ContentApp level
- **Pattern**: When two sibling components need shared state (e.g., HoverPlayer owns speech controller, FloatingWidget controls speed), use a lightweight React Context at the `ContentApp` level.
- **Rationale**: Zero new dependencies, keeps content script bundle small. Only 2 consumers means re-render cost is negligible. Avoids prop drilling through ContentApp and keeps siblings decoupled.
- **Convention**: Place context files in `src/content/context/` with a `use[Feature]()` hook export.

### Popovers/panels must not be children of `overflow: hidden` containers
- **Pattern**: The `.floating-widget` uses `overflow: hidden` for its expand/collapse animation. Any absolutely-positioned child that renders *outside* the widget bounds (e.g., `right: calc(100% + 12px)`) will be clipped invisibly.
- **Solution**: Render such elements as siblings in the parent `.floating-widget-container` using a React fragment (`<>...</>`) rather than as children of the overflow-hidden element.
- **Applies to**: Any future popover, tooltip, dropdown, or panel triggered from within the floating widget.

### Click-outside detection inside closed Shadow DOM requires `getRootNode()`
- **Problem**: `document.addEventListener("pointerdown", ...)` with `e.composedPath().includes(element)` does NOT work inside a closed Shadow DOM. The document-level listener can't see elements within the shadow tree — every click appears "outside."
- **Solution**: Use `element.getRootNode()` to get the shadow root, attach the listener there, and use `panel.contains(e.target)` for containment checks instead of `composedPath()`.
- **Pattern**:
  ```typescript
  const rootNode = ref.current?.getRootNode() as ShadowRoot | Document;
  rootNode?.addEventListener("pointerdown", handler, true);
  // In handler: if (!panel.contains(e.target as Node)) { onClose(); }
  ```
- **Applies to**: Any click-outside, focus-trap, or dismiss-on-blur logic within the content script's Shadow DOM.

---

## Notes

- Keep entries concise and actionable
- Remove patterns that are no longer relevant
- Update patterns as the project evolves
- Focus on what's unique to this project
