import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors, FontFamily, SIZES } from "../utils";

interface StatCardProps {
  value: string | number;
  label: string;
  accentColor?: string;
}

export default function StatCard({ value, label, accentColor = Colors.primary }: StatCardProps) {
  return (
    <View style={styles.card}>
      <Text style={[styles.value, { color: accentColor }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: SIZES.radius.md,
    paddingVertical: SIZES.md,
    alignItems: "center",
    gap: SIZES.xs,
  },
  value: {
    fontFamily: FontFamily.extraBold,
    fontSize: SIZES.h2,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.caption,
    color: Colors.textSecondary,
  },
});
