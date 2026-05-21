import { FloatingWidget } from "@/components/FloatingWidget";
import { HoverPlayer } from "@/components/HoverPlayer";
import { SpeedProvider } from "./context/SpeedContext";

export function ContentApp() {
  return (
    <SpeedProvider>
      <HoverPlayer />
      <div className="floating-widget-container">
        <FloatingWidget />
      </div>
    </SpeedProvider>
  );
}
