import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { FontFamily, SIZES } from "../utils";

interface ScorePillProps {
  label: string;
  value: number;
  color: string;
  prefix?: string;
}

export default function ScorePill({ label, value, color, prefix = "+" }: ScorePillProps) {
  return (
    <View style={[styles.pill, { borderColor: color }]}>
      <Text style={[styles.text, { color }]}>
        {prefix}{value} {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderWidth: 1,
    borderRadius: SIZES.radius.full,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  text: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
  },
});
