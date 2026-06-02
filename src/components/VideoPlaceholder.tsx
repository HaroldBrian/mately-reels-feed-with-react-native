import { Image } from "expo-image";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Colors } from "../utils";
import { getMuxThumbnail } from "../utils/mux";

interface VideoPlaceholderProps {
  playbackId: string;
  width: number;
  height: number;
}

const VideoPlaceholder = React.memo(
  function VideoPlaceholder({
    playbackId,
    width,
    height,
  }: VideoPlaceholderProps) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Image
          source={{ uri: getMuxThumbnail(playbackId) }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      </View>
    );
  },
  (prev, next) =>
    prev.playbackId === next.playbackId &&
    prev.width === next.width &&
    prev.height === next.height,
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
    overflow: "hidden",
  },
});

export default VideoPlaceholder;
