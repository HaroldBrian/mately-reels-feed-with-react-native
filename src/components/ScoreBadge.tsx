import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors } from "../utils";

interface ScoreBadgeProps {
  score: number; // 0–100
}

function getBadgeColor(score: number): string {
  if (score > 70) return Colors.primary;
  if (score >= 40) return "#1E90FF";
  return Colors.textSecondary;
}

function getTextColor(score: number): string {
  return score > 70 ? Colors.background : Colors.text;
}

const ScoreBadge = React.memo(function ScoreBadge({ score }: ScoreBadgeProps) {
  const bg = getBadgeColor(score);
  const fg = getTextColor(score);

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: fg }]}>{score}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 11,
    fontWeight: "800",
  },
});

export default ScoreBadge;
