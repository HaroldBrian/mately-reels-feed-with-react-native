import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors, FontFamily, SIZES } from "../utils";

interface SectionCardProps {
  title: string;
  children: React.ReactNode;
  noPadding?: boolean;
}

export default function SectionCard({ title, children, noPadding = false }: SectionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={[styles.body, noPadding && styles.bodyNoPadding]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: SIZES.radius.lg,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.lg,
    paddingBottom: SIZES.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: SIZES.h3,
    color: Colors.text,
  },
  body: {
    padding: SIZES.lg,
    gap: SIZES.md,
  },
  bodyNoPadding: {
    padding: 0,
  },
});
