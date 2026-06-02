import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  PanResponder,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Video from "react-native-video";
import type { VideoRef } from "react-native-video";
import { Video as VideoData } from "../types";
import { Colors, FontFamily, getMuxHLS, SIZES } from "../utils";
import Avatar from "./Avatar";
import CommentsModal from "./CommentsModal";
import GameTag from "./GameTag";
import IconButton from "./IconButton";
import MoreOptionsModal from "./MoreOptionsModal";
import ScoreBadge from "./ScoreBadge";
import { useAppState } from "../hooks/useAppState";
import { useUserPreferences } from "../context/UserPreferencesContext";
import { scoreVideo } from "../utils/recommendationEngine";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

interface VideoItemProps {
  video: VideoData;
  isActive: boolean;
  shouldPreload: boolean;
  itemHeight: number;
  onLike?: (id: string) => void;
}

const VideoItem = React.memo(
  function VideoItem({
    video,
    isActive,
    shouldPreload,
    itemHeight,
    onLike,
  }: VideoItemProps) {
    const { isActive: appIsActive } = useAppState();
    const { prefs, updatePrefs } = useUserPreferences();

    const [userPaused, setUserPaused] = useState(false);
    const muted = prefs.globalMuted;
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(video.likes);
    const [following, setFollowing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [bufferedProgress, setBufferedProgress] = useState(0);
    const [isBuffering, setIsBuffering] = useState(false);
    const [isScrubbing, setIsScrubbing] = useState(false);
    const [scrubProgress, setScrubProgress] = useState(0);
    const [descriptionExpanded, setDescriptionExpanded] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [showMoreOptions, setShowMoreOptions] = useState(false);

    const videoRef = useRef<VideoRef>(null);
    const wasActiveRef = useRef(isActive);
    const ttffStartRef = useRef<number | null>(null);
    const userPausedRef = useRef(false);
    // Refs pour accès dans PanResponder (closures figées)
    const durationRef = useRef(0);
    const scrubProgressRef = useRef(0);
    const isScrubbingRef = useRef(false);

    const iconOpacity = useSharedValue(0);
    const iconAnimStyle = useAnimatedStyle(() => ({
      opacity: iconOpacity.value,
    }));

    const paused = !isActive || userPaused || !appIsActive;

    useEffect(() => {
      const wasActive = wasActiveRef.current;
      wasActiveRef.current = isActive;
      if (isActive && !wasActive) {
        userPausedRef.current = false;
        setUserPaused(false);
        iconOpacity.value = withTiming(0, { duration: 0 });
        if (ttffStartRef.current === null) {
          ttffStartRef.current = performance.now();
        }
      } else if (!isActive && wasActive) {
        iconOpacity.value = withTiming(0, { duration: 150 });
      }
    }, [isActive, iconOpacity]);

    const handleLoad = useCallback(
      ({ duration: d }: { duration: number }) => {
        durationRef.current = d;
        if (isActive && ttffStartRef.current !== null) {
          ttffStartRef.current = null;
        }
      },
      [isActive],
    );

    const handleProgress = useCallback(
      ({
        currentTime,
        playableDuration,
      }: {
        currentTime: number;
        playableDuration: number;
      }) => {
        if (durationRef.current <= 0) return;
        if (!isScrubbingRef.current) {
          setProgress(Math.min(1, currentTime / durationRef.current));
        }
        setBufferedProgress(
          Math.min(1, (playableDuration || 0) / durationRef.current),
        );
      },
      [],
    );

    const handleReadyForDisplay = useCallback(() => {
      if (isActive && ttffStartRef.current !== null) {
        ttffStartRef.current = null;
      }
    }, [isActive]);

    const handleBuffer = useCallback(
      ({ isBuffering: b }: { isBuffering: boolean }) => setIsBuffering(b),
      [],
    );

    const togglePause = useCallback(() => {
      const nextPaused = !userPausedRef.current;
      userPausedRef.current = nextPaused;
      setUserPaused(nextPaused);
      if (nextPaused) {
        // Pause : icon visible 2s puis semi-transparent
        iconOpacity.value = withSequence(
          withTiming(1, { duration: 150 }),
          withTiming(1, { duration: 2000 }),
          withTiming(0.35, { duration: 400 }),
        );
      } else {
        // Reprise : flash bref puis disparaît
        iconOpacity.value = withSequence(
          withTiming(1, { duration: 100 }),
          withTiming(1, { duration: 400 }),
          withTiming(0, { duration: 200 }),
        );
      }
    }, [iconOpacity]);

    const handleMute = useCallback(
      () => updatePrefs({ globalMuted: !prefs.globalMuted }),
      [prefs.globalMuted, updatePrefs],
    );

    const handleLike = useCallback(() => {
      setLiked((prev) => {
        setLikeCount((c) => (prev ? c - 1 : c + 1));
        return !prev;
      });
      onLike?.(video.id);
    }, [video.id, onLike]);

    const handleShare = useCallback(async () => {
      try {
        await Share.share({
          message: `🎮 Regarde ce clip ${video.game} de @${video.author.username} sur Mately !\n"${video.title}"`,
          title: video.title,
        });
      } catch {
        // utilisateur a fermé le share sheet
      }
    }, [video]);

    const handleOpenComments = useCallback(() => setShowComments(true), []);
    const handleCloseComments = useCallback(() => setShowComments(false), []);
    const handleOpenMoreOptions = useCallback(
      () => setShowMoreOptions(true),
      [],
    );
    const handleCloseMoreOptions = useCallback(
      () => setShowMoreOptions(false),
      [],
    );
    const handleFollow = useCallback(() => setFollowing((f) => !f), []);
    const handleToggleDescription = useCallback(
      () => setDescriptionExpanded((e) => !e),
      [],
    );

    // ── PanResponder pour scrubbing ──────────────────────────────────────
    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          isScrubbingRef.current = true;
          setIsScrubbing(true);
          const ratio = clamp(evt.nativeEvent.locationX / SCREEN_WIDTH, 0, 1);
          scrubProgressRef.current = ratio;
          setScrubProgress(ratio);
        },
        onPanResponderMove: (evt) => {
          const ratio = clamp(evt.nativeEvent.locationX / SCREEN_WIDTH, 0, 1);
          scrubProgressRef.current = ratio;
          setScrubProgress(ratio);
        },
        onPanResponderRelease: () => {
          if (durationRef.current > 0) {
            videoRef.current?.seek(
              scrubProgressRef.current * durationRef.current,
            );
          }
          setProgress(scrubProgressRef.current);
          isScrubbingRef.current = false;
          setIsScrubbing(false);
        },
        onPanResponderTerminate: () => {
          isScrubbingRef.current = false;
          setIsScrubbing(false);
        },
      }),
    ).current;

    const score = scoreVideo(video, prefs);
    const displayProgress = isScrubbing ? scrubProgress : progress;
    const thumbLeft = clamp(
      displayProgress * SCREEN_WIDTH - 7,
      0,
      SCREEN_WIDTH - 14,
    );
    const timeLabelLeft = clamp(
      displayProgress * SCREEN_WIDTH - 22,
      4,
      SCREEN_WIDTH - 48,
    );

    const source =
      shouldPreload || isActive
        ? { uri: getMuxHLS(video.playbackId) }
        : undefined;

    const formattedLikes =
      likeCount >= 1000
        ? `${(likeCount / 1000).toFixed(1)}k`
        : String(likeCount);

    return (
      <View style={[styles.container, { height: itemHeight }]}>
        {source && (
          <Video
            ref={videoRef}
            source={source}
            style={[styles.video, { height: itemHeight }]}
            resizeMode="cover"
            paused={paused}
            muted={!isActive || muted}
            repeat
            onLoad={handleLoad}
            onProgress={handleProgress}
            onReadyForDisplay={handleReadyForDisplay}
            onBuffer={handleBuffer}
            ignoreSilentSwitch="ignore"
            playInBackground={false}
            playWhenInactive={false}
          />
        )}

        {/* Zone de tap pause/play — en dessous de la barre de progression */}
        <TouchableWithoutFeedback onPress={togglePause}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>

        {/* Icône pause/play centrale */}
        <Animated.View
          style={[styles.pauseIcon, iconAnimStyle]}
          pointerEvents="none"
        >
          <View style={styles.pauseIconBg}>
            <Ionicons
              name={userPaused ? "play" : "pause"}
              size={40}
              color={Colors.primary}
            />
          </View>
        </Animated.View>

        {/* Indicateur de buffering */}
        {isBuffering && isActive && (
          <View style={styles.bufferingWrap} pointerEvents="none">
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        )}

        {/* Gradient sombre bas */}
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.9)"]}
          style={styles.gradient}
          pointerEvents="none"
        />

        {/* Score badge haut-droite */}
        <View style={styles.scoreBadgeWrap} pointerEvents="none">
          <ScoreBadge score={score} />
        </View>

        {/* ── Actions droite ── */}
        <View style={styles.actionsWrap}>
          {/* Son */}
          <IconButton
            icon={
              <Ionicons
                name={muted ? "volume-mute" : "volume-high"}
                size={24}
                color={muted ? Colors.textSecondary : Colors.text}
              />
            }
            onPress={handleMute}
          />
          {/* Like */}
          <IconButton
            icon={
              <Ionicons
                name={liked ? "heart" : "heart-outline"}
                size={28}
                color={liked ? Colors.primary : Colors.text}
              />
            }
            label={formattedLikes}
            onPress={handleLike}
            active={liked}
          />
          {/* Commentaires */}
          <IconButton
            icon={
              <Ionicons
                name="chatbubble-outline"
                size={26}
                color={Colors.text}
              />
            }
            label={video.comments}
            onPress={handleOpenComments}
          />
          {/* Partager */}
          <IconButton
            icon={
              <Ionicons
                name="arrow-redo-outline"
                size={26}
                color={Colors.text}
              />
            }
            onPress={handleShare}
          />
          {/* Plus d'options */}
          <IconButton
            icon={
              <Ionicons
                name="ellipsis-horizontal"
                size={22}
                color={Colors.text}
              />
            }
            onPress={handleOpenMoreOptions}
          />
        </View>

        {/* ── Info bas-gauche ── */}
        <View style={styles.infoWrap} pointerEvents="box-none">
          <View style={styles.authorRow}>
            <Avatar
              uri={video.author.avatarUri}
              name={video.author.username}
              size={38}
            />
            <View style={styles.authorTexts}>
              <Text style={styles.username} numberOfLines={1}>
                @{video.author.username}
              </Text>
              <GameTag game={video.game} size="sm" />
            </View>
            <TouchableOpacity
              style={[styles.followBtn, following && styles.followBtnActive]}
              onPress={handleFollow}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.followBtnText,
                  following && styles.followBtnTextActive,
                ]}
              >
                {following ? "Suivi" : "Suivre"}
              </Text>
            </TouchableOpacity>
          </View>

          {video.description ? (
            <View style={styles.descriptionWrap}>
              <Text
                style={styles.descriptionText}
                numberOfLines={descriptionExpanded ? undefined : 1}
              >
                {video.description}
              </Text>
              <TouchableOpacity
                onPress={handleToggleDescription}
                activeOpacity={0.7}
              >
                <Text style={styles.seeMoreText}>
                  {descriptionExpanded ? "voir moins" : "voir plus"}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {/* ── Barre de progression + scrubbing ── */}
        {/* La zone de touch est haute pour faciliter l'interaction */}
        <View
          {...panResponder.panHandlers}
          style={[
            styles.progressBarTouch,
            isScrubbing && styles.progressBarTouchScrubbing,
          ]}
        >
          {/* Piste */}
          <View
            style={[
              styles.progressTrack,
              isScrubbing && styles.progressTrackScrubbing,
            ]}
          >
            {/* Partie bufférisée */}
            <View
              style={[
                styles.bufferedFill,
                { width: `${bufferedProgress * 100}%` },
              ]}
            />
            {/* Partie jouée */}
            <View
              style={[
                styles.playedFill,
                { width: `${displayProgress * 100}%` },
              ]}
            />
          </View>

          {/* Thumb visible pendant le scrubbing */}
          {isScrubbing && (
            <View style={[styles.scrubThumb, { left: thumbLeft }]} />
          )}
        </View>

        {/* Label temps pendant le scrubbing */}
        {isScrubbing && (
          <View
            style={[styles.scrubTimeLabel, { left: timeLabelLeft }]}
            pointerEvents="none"
          >
            <Text style={styles.scrubTimeLabelText}>
              {durationRef.current > 0
                ? formatTime(displayProgress * durationRef.current)
                : "--:--"}
            </Text>
          </View>
        )}

        {/* Modaux */}
        <CommentsModal
          visible={showComments}
          commentsCount={video.comments}
          onClose={handleCloseComments}
        />
        <MoreOptionsModal
          visible={showMoreOptions}
          video={video}
          onClose={handleCloseMoreOptions}
          onNotInterested={handleCloseMoreOptions}
        />
      </View>
    );
  },
  (prev, next) =>
    prev.video.id === next.video.id &&
    prev.isActive === next.isActive &&
    prev.shouldPreload === next.shouldPreload &&
    prev.itemHeight === next.itemHeight,
);

const TRACK_HEIGHT = 3;
const TRACK_HEIGHT_SCRUBBING = 5;
const THUMB_SIZE = 14;
const TOUCH_AREA_HEIGHT = 40;

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    backgroundColor: Colors.background,
    overflow: "hidden",
  },
  video: {
    width: SCREEN_WIDTH,
    position: "absolute",
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 320,
  },
  bufferingWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreBadgeWrap: {
    position: "absolute",
    top: 56,
    right: 16,
  },
  pauseIcon: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  pauseIconBg: {
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 40,
    padding: 16,
  },
  actionsWrap: {
    position: "absolute",
    bottom: 110,
    right: 12,
    gap: SIZES.xl,
    alignItems: "center",
  },
  infoWrap: {
    position: "absolute",
    bottom: 52,
    left: 12,
    right: 76,
    gap: SIZES.sm,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.sm,
  },
  authorTexts: {
    flex: 1,
    gap: 3,
    overflow: "hidden",
  },
  username: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.body,
    color: Colors.text,
  },
  followBtn: {
    borderWidth: 1.5,
    borderColor: Colors.text,
    borderRadius: SIZES.radius.full,
    paddingHorizontal: SIZES.md,
    paddingVertical: 5,
  },
  followBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: "rgba(255,246,26,0.12)",
  },
  followBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.tag,
    color: Colors.text,
  },
  followBtnTextActive: {
    color: Colors.primary,
  },
  descriptionWrap: {
    gap: 2,
  },
  descriptionText: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.body,
    color: "rgba(255,255,255,0.85)",
    lineHeight: 19,
  },
  seeMoreText: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  // Barre de progression
  progressBarTouch: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: TOUCH_AREA_HEIGHT,
    justifyContent: "flex-end",
    paddingBottom: 8,
    overflow: "visible",
  },
  progressBarTouchScrubbing: {
    height: TOUCH_AREA_HEIGHT + 20,
    paddingBottom: 12,
  },
  progressTrack: {
    height: TRACK_HEIGHT,
    backgroundColor: "rgba(255,255,255,0.2)",
    overflow: "visible",
  },
  progressTrackScrubbing: {
    height: TRACK_HEIGHT_SCRUBBING,
  },
  bufferedFill: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  playedFill: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: Colors.primary,
  },
  scrubThumb: {
    position: "absolute",
    top: -(THUMB_SIZE - TRACK_HEIGHT) / 2,
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: Colors.primary,
    elevation: 4,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 4,
  },
  scrubTimeLabel: {
    position: "absolute",
    bottom: TOUCH_AREA_HEIGHT + 4,
    backgroundColor: "rgba(0,0,0,0.75)",
    borderRadius: SIZES.radius.xs,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  scrubTimeLabelText: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.caption,
    color: Colors.text,
  },
});

export default VideoItem;
