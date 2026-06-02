import React from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { Colors, FontFamily, SIZES } from "../utils";

interface ToggleRowProps {
  label: string;
  sub?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
  disabled?: boolean;
}

export default function ToggleRow({ label, sub, value, onValueChange, disabled = false }: ToggleRowProps) {
  return (
    <View style={[styles.row, disabled && styles.rowDisabled]}>
      <View style={styles.texts}>
        <Text style={styles.label}>{label}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: Colors.border, true: Colors.primary }}
        thumbColor={Colors.background}
        ios_backgroundColor={Colors.border}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SIZES.md,
  },
  rowDisabled: {
    opacity: 0.45,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.body,
    color: Colors.text,
  },
  sub: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
});
