import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Avatar from "../components/Avatar";
import GameTag from "../components/GameTag";
import StatCard from "../components/StatCard";
import { PROFILE, PROFILE_STATS } from "../constants";
import { useUserPreferences } from "../context/UserPreferencesContext";
import { Colors, FontFamily, SIZES, Typography } from "../utils";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { prefs } = useUserPreferences();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + SIZES.lg },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileHeader}>
        <Avatar name={PROFILE.username} size={SIZES["4xl"] * 2} />
        <View style={styles.profileInfo}>
          <Text style={styles.username}>{PROFILE.username}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>NIVEAU {PROFILE.level}</Text>
            </View>
            <GameTag game={prefs.favoriteGame} size="sm" />
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        {PROFILE_STATS.map((s) => (
          <StatCard key={s.label} value={s.value} label={s.label} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: SIZES.xl,
    paddingBottom: SIZES["4xl"],
    gap: SIZES.xxl,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.lg,
  },
  profileInfo: {
    flex: 1,
    gap: SIZES.sm,
  },
  username: {
    ...Typography.h2,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.sm,
  },
  levelBadge: {
    backgroundColor: Colors.accent,
    borderRadius: SIZES.radius.xs,
    paddingHorizontal: SIZES.sm,
    paddingVertical: 3,
  },
  levelText: {
    ...Typography.tag,
    color: Colors.text,
  },
  statsRow: {
    flexDirection: "row",
    gap: SIZES.md,
  },
});
