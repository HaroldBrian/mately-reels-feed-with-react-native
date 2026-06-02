import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Dimensions,
  InteractionManager,
  LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import {
  LegendList,
  LegendListRef,
  ViewToken,
} from "@legendapp/list/react-native";
import { Video } from "../types";
import { Colors } from "../utils";
import VideoItem from "./VideoItem";
import VideoPlaceholder from "./VideoPlaceholder";
import PerformanceMonitor from "./PerformanceMonitor";
import { useUserPreferences } from "../context/UserPreferencesContext";

// Constantes de préchargement
const PRELOAD_AHEAD = Platform.OS === "android" ? 3 : 5;
const PRELOAD_BEHIND = 1;
const DRAW_DISTANCE_MULTIPLIER = Platform.OS === "android" ? 2 : 3;
const SCROLL_EVENT_THROTTLE = Platform.OS === "android" ? 32 : 16;
const DECELERATION_RATE = 0.98;
const ITEM_OVERLAP = 4;

const SCREEN_WIDTH = Dimensions.get("window").width;
const FALLBACK_HEIGHT = Math.ceil(Dimensions.get("window").height);

type Direction = "up" | "down";

interface FeedListProps {
  videos: Video[];
  onMarkAsSeen?: (id: string) => void;
}

const FeedList = React.memo(function FeedList({
  videos,
  onMarkAsSeen,
}: FeedListProps) {
  const { prefs } = useUserPreferences();
  const listRef = useRef<LegendListRef | null>(null);
  const currentIndexRef = useRef(0);
  const directionRef = useRef<Direction>("down");
  const [renderTrigger, setRenderTrigger] = useState(0);
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(
    Platform.OS === "ios" ? FALLBACK_HEIGHT : null,
  );
  const [currentIndexForMonitor, setCurrentIndexForMonitor] = useState(0);

  const itemHeight = useMemo(
    () => (measuredHeight ?? FALLBACK_HEIGHT) + ITEM_OVERLAP,
    [measuredHeight],
  );

  const handleContainerLayout = useCallback((e: LayoutChangeEvent) => {
    const h = Math.ceil(e.nativeEvent.layout.height);
    if (h > 0) setMeasuredHeight(h);
  }, []);

  // Auto-scroll : avance à la vidéo suivante toutes les 10s si activé
  useEffect(() => {
    if (!prefs.autoScroll) return;
    const interval = setInterval(() => {
      const next = Math.min(currentIndexRef.current + 1, videos.length - 1);
      if (next === currentIndexRef.current) return;
      listRef.current?.scrollToIndex({
        index: next,
        animated: true,
        viewPosition: 0,
      });
    }, 10_000);
    return () => clearInterval(interval);
  }, [prefs.autoScroll, videos.length]);

  // Marquer la vidéo courante comme vue après interaction (non bloquant)
  useEffect(() => {
    const video = videos[currentIndexRef.current];
    if (!video) return;
    const task = InteractionManager.runAfterInteractions(() => {
      onMarkAsSeen?.(video.id);
      setCurrentIndexForMonitor(currentIndexRef.current);
    });
    return () => task.cancel();
  }, [renderTrigger, videos, onMarkAsSeen]);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
    minimumViewTime: 100,
    waitForInteraction: false,
  }).current;

  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const nextIndex = viewableItems[0]?.index ?? -1;
      if (nextIndex === -1 || videos.length === 0) return;

      const clamped = Math.max(0, Math.min(nextIndex, videos.length - 1));
      const prev = currentIndexRef.current;
      if (clamped === prev) return;

      directionRef.current = clamped > prev ? "down" : "up";
      currentIndexRef.current = clamped;
      setRenderTrigger((t) => t + 1);
    },
    [videos.length],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Video; index: number }) => {
      const currentIdx = currentIndexRef.current;
      const dir = directionRef.current;
      const isActive = index === currentIdx;
      const dist = index - currentIdx;

      const isAhead = dir === "down" ? dist > 0 : dist < 0;
      const isBehind = dir === "down" ? dist < 0 : dist > 0;
      const shouldPreload =
        isActive ||
        Math.abs(dist) <= 1 ||
        (isAhead && Math.abs(dist) <= PRELOAD_AHEAD) ||
        (isBehind && Math.abs(dist) <= PRELOAD_BEHIND);

      if (!shouldPreload) {
        return (
          <VideoPlaceholder
            playbackId={item.playbackId}
            width={SCREEN_WIDTH}
            height={itemHeight}
          />
        );
      }

      return (
        <VideoItem
          video={item}
          isActive={isActive}
          shouldPreload={shouldPreload}
          itemHeight={itemHeight}
        />
      );
    },
    [renderTrigger, itemHeight],
  );

  const keyExtractor = useCallback((item: Video) => item.id, []);

  const getFixedItemSize = useCallback(() => itemHeight, [itemHeight]);

  const drawDistance = useMemo(
    () => itemHeight * DRAW_DISTANCE_MULTIPLIER,
    [itemHeight],
  );

  const viewabilityConfigCallbackPairs = useMemo(
    () => [
      { viewabilityConfig, onViewableItemsChanged: handleViewableItemsChanged },
    ],
    [handleViewableItemsChanged],
  );

  const getItemType = useCallback(() => "video" as const, []);

  const listReady = measuredHeight !== null;

  return (
    <View style={styles.container} onLayout={handleContainerLayout}>
      {listReady && (
        <LegendList
          ref={listRef}
          data={videos}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          extraData={renderTrigger}
          estimatedItemSize={itemHeight}
          getFixedItemSize={getFixedItemSize}
          drawDistance={drawDistance}
          getItemType={getItemType}
          recycleItems={false}
          pagingEnabled
          snapToInterval={itemHeight}
          snapToAlignment="start"
          decelerationRate={DECELERATION_RATE}
          scrollEventThrottle={SCROLL_EVENT_THROTTLE}
          disableIntervalMomentum
          viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs}
          showsVerticalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"
          style={styles.list}
        />
      )}
      {/* <PerformanceMonitor currentIndex={currentIndexForMonitor} /> */}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    flex: 1,
    width: SCREEN_WIDTH,
  },
});

export default FeedList;
