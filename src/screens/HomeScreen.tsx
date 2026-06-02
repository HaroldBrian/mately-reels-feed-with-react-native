import { Ionicons } from "@expo/vector-icons";
import React, { useCallback } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors, FontFamily, SIZES, Typography } from "../utils";

interface HomeScreenProps {
  onNavigateToReels: () => void;
}

export default function HomeScreen({ onNavigateToReels }: HomeScreenProps) {
  const insets = useSafeAreaInsets();

  const handleReelsPress = useCallback(() => {
    onNavigateToReels();
  }, [onNavigateToReels]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + SIZES.lg },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>MATELY</Text>
        <Text style={styles.tagline}>Trouve ton Mate</Text>
      </View>

      {/* CTA principal */}
      <TouchableOpacity
        style={styles.ctaButton}
        onPress={handleReelsPress}
        activeOpacity={0.85}
      >
        <Ionicons
          name="play-circle"
          size={SIZES.xl}
          color={Colors.background}
        />
        <Text style={styles.ctaText}>VOIR LES REELS</Text>
      </TouchableOpacity>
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
  header: {
    gap: SIZES.xs,
  },
  logo: {
    fontFamily: FontFamily.black,
    fontSize: SIZES.largeTitle,
    color: Colors.primary,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  tagline: {
    ...Typography.h3,
  },
  ctaButton: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SIZES.sm,
    paddingVertical: SIZES.md,
    borderRadius: SIZES.radius.md,
  },
  ctaText: {
    ...Typography.cta,
  },
  section: {
    gap: SIZES.md,
  },
  sectionTitle: {
    ...Typography.h2,
  },
  trendingList: {
    gap: SIZES.md,
    paddingRight: SIZES.xs,
  },
  trendingCard: {
    width: 200,
    backgroundColor: Colors.card,
    borderRadius: SIZES.radius.lg,
    overflow: "hidden",
  },
  thumbnail: {
    width: 200,
    height: 120,
  },
  cardContent: {
    padding: SIZES.sm + 2,
    gap: SIZES.sm,
  },
  cardTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.body,
    color: Colors.text,
    lineHeight: 18,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  gamesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SIZES.sm,
  },
  gameChip: {
    opacity: 0.65,
  },
  gameChipActive: {
    opacity: 1,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderRadius: SIZES.radius.sm,
  },
});
