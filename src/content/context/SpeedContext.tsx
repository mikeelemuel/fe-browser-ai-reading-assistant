import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

export const SPEED_PRESETS = [0.8, 1, 1.2, 1.5, 2, 2.5] as const;
export type SpeedPreset = (typeof SPEED_PRESETS)[number];

interface SpeedContextValue {
  readonly speed: SpeedPreset;
  readonly setSpeed: (speed: SpeedPreset) => void;
  readonly incrementSpeed: () => void;
  readonly decrementSpeed: () => void;
}

const SpeedContext = createContext<SpeedContextValue | null>(null);

export function SpeedProvider({ children }: { readonly children: ReactNode }) {
  const [speed, setSpeedRaw] = useState<SpeedPreset>(1);

  const setSpeed = useCallback((s: SpeedPreset) => {
    setSpeedRaw(s);
  }, []);

  const incrementSpeed = useCallback(() => {
    setSpeedRaw((current) => {
      const idx = SPEED_PRESETS.indexOf(current);
      if (idx < SPEED_PRESETS.length - 1) return SPEED_PRESETS[idx + 1];
      return current;
    });
  }, []);

  const decrementSpeed = useCallback(() => {
    setSpeedRaw((current) => {
      const idx = SPEED_PRESETS.indexOf(current);
      if (idx > 0) return SPEED_PRESETS[idx - 1];
      return current;
    });
  }, []);

  return (
    <SpeedContext.Provider
      value={{ speed, setSpeed, incrementSpeed, decrementSpeed }}
    >
      {children}
    </SpeedContext.Provider>
  );
}

export function useSpeed(): SpeedContextValue {
  const ctx = useContext(SpeedContext);
  if (!ctx) throw new Error("useSpeed must be used within SpeedProvider");
  return ctx;
}
