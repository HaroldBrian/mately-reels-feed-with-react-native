import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors, FontFamily, SIZES } from "../utils";

interface CriterionRowProps {
  label: string;
  description: string;
  maxPts: number;
  barColor: string;
  active?: boolean;
}

export default function CriterionRow({ label, description, maxPts, barColor, active = true }: CriterionRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.header}>
        <Text style={[styles.label, !active && styles.dimmed]}>{label}</Text>
        <Text style={[styles.pts, { color: active ? barColor : Colors.textSecondary }]}>
          {active ? `+${maxPts} pts` : "0 pt"}
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${maxPts}%`,
              backgroundColor: active ? barColor : Colors.border,
              opacity: active ? 1 : 0.35,
            },
          ]}
        />
      </View>
      <Text style={[styles.description, !active && styles.dimmed]}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 5,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.body,
    color: Colors.text,
  },
  pts: {
    fontFamily: FontFamily.bold,
    fontSize: SIZES.caption,
  },
  track: {
    height: 6,
    backgroundColor: Colors.surface,
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: 6,
    borderRadius: 3,
  },
  description: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  dimmed: {
    opacity: 0.4,
  },
});
