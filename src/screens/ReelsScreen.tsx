import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FeedList from "../components/FeedList";
import { useUserPreferences } from "../context/UserPreferencesContext";
import { useVideoFeed } from "../hooks/useVideoFeed";
import { Colors, FontFamily, SIZES, Typography } from "../utils";

export default function ReelsScreen() {
  const { prefs } = useUserPreferences();
  const { sortedVideos, loading, error, markAsSeen } = useVideoFeed({ prefs });
  const [query, setQuery] = useState("");
  const insets = useSafeAreaInsets();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Impossible de charger les vidéos</Text>
        <Text style={styles.errorDetail}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FeedList videos={sortedVideos} onMarkAsSeen={markAsSeen} />

      {/* Barre de recherche flottante */}
      <View
        style={[styles.searchBar, { top: insets.top + SIZES.sm }]}
        pointerEvents="box-none"
      >
        <Ionicons name="search" size={16} color="rgba(255,255,255,0.6)" />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher..."
          placeholderTextColor="rgba(255,255,255,0.45)"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    gap: SIZES.md,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  errorText: {
    ...Typography.h3,
    textAlign: "center",
  },
  errorDetail: {
    ...Typography.caption,
    textAlign: "center",
    paddingHorizontal: SIZES["3xl"],
  },
  searchBar: {
    position: "absolute",
    left: SIZES.lg,
    right: SIZES.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.sm,
    backgroundColor: "rgba(0, 0, 0, 0.15)",
    borderRadius: SIZES.radius.md,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: SIZES.body,
    color: Colors.text,
    paddingVertical: 0,
  },
});
