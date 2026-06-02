import { useRef } from "react";
import { ViewabilityConfig } from "react-native";

/**
 * Config viewability réutilisable  pour éviter les re-rendus FlatList.
 * 50% de l'item visible pendant 100ms minimum considéré "vu".
 */
export function useViewabilityConfig(): ViewabilityConfig {
  return useRef<ViewabilityConfig>({
    itemVisiblePercentThreshold: 50,
    minimumViewTime: 100,
    waitForInteraction: false,
  }).current;
}
