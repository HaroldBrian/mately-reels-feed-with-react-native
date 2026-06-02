import { useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";

interface UseAppStateResult {
  appState: AppStateStatus;
  isActive: boolean;
}

export function useAppState(): UseAppStateResult {
  const [appState, setAppState] = useState<AppStateStatus>(
    AppState.currentState,
  );
  const appStateRef = useRef(appState);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => {
      appStateRef.current = next;
      setAppState(next);
    });
    return () => subscription.remove();
  }, []);

  return { appState, isActive: appState === "active" };
}
