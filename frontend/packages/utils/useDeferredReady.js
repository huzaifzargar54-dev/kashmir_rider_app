import { useEffect, useState } from "react";
import { InteractionManager } from "react-native";

export const useDeferredReady = (enabled = true, delayMs = 0) => {
  const [ready, setReady] = useState(!enabled);

  useEffect(() => {
    if (!enabled) {
      setReady(false);
      return undefined;
    }

    let timeoutId;
    let cancelled = false;
    let interactionHandle;
    const frameId = requestAnimationFrame(() => {
      interactionHandle = InteractionManager.runAfterInteractions(() => {
        if (cancelled) {
          return;
        }

        if (delayMs > 0) {
          timeoutId = setTimeout(() => {
            if (!cancelled) {
              setReady(true);
            }
          }, delayMs);
          return;
        }

        setReady(true);
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      interactionHandle?.cancel?.();
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [delayMs, enabled]);

  return ready;
};
