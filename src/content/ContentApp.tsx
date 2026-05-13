import { FloatingWidget } from "@/components/FloatingWidget";
import { HoverPlayer } from "@/components/HoverPlayer";

export function ContentApp() {
  return (
    <>
      <HoverPlayer />
      <div className="floating-widget-container">
        <FloatingWidget />
      </div>
    </>
  );
}
