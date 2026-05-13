import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ContentApp } from "./ContentApp";
import styles from "./content.css?inline";

function injectHighlightStyles(): void {
  if (document.getElementById("speechy-highlight-styles")) return;

  const highlightStyle = document.createElement("style");
  highlightStyle.id = "speechy-highlight-styles";
  highlightStyle.textContent = `
    ::highlight(speechify-word-highlight) { background-color: #fbbf24; }
    ::highlight(speechify-paragraph-highlight) { background-color: #fef3c7; }
  `;
  document.head.appendChild(highlightStyle);
}

function bootstrap(): void {
  // Guard: don't inject if already present
  if (document.getElementById("speechy-host")) return;

  // Inject highlight styles into the page (not shadow DOM)
  injectHighlightStyles();

  // Create host element — covers document but doesn't block interaction
  const host = document.createElement("div");
  host.id = "speechy-host";
  host.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 2147483647;
    pointer-events: none;
  `;
  document.body.appendChild(host);

  // Attach closed Shadow DOM for style isolation
  const shadow = host.attachShadow({ mode: "closed" });

  // Inject styles into shadow DOM
  const styleEl = document.createElement("style");
  styleEl.textContent = styles;
  shadow.appendChild(styleEl);

  // Create React mount point
  const mountPoint = document.createElement("div");
  mountPoint.id = "speechy-mount";
  shadow.appendChild(mountPoint);

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false },
    },
  });

  ReactDOM.createRoot(mountPoint).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <ContentApp />
      </QueryClientProvider>
    </React.StrictMode>
  );
}

// Ensure body exists before bootstrapping
if (document.body) {
  bootstrap();
} else {
  document.addEventListener("DOMContentLoaded", bootstrap);
}
