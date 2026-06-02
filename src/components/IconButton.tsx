import React, { ReactNode, useCallback } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Colors, Typography } from "../utils";

const { createAnimatedComponent } = Animated;
import { TouchableOpacity } from "react-native";
const AnimatedTouchable = createAnimatedComponent(TouchableOpacity);

interface IconButtonProps {
  icon: ReactNode;
  label?: string | number;
  onPress: () => void;
  active?: boolean;
}

const IconButton = React.memo(function IconButton({
  icon,
  label,
  onPress,
  active = false,
}: IconButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.85, { damping: 10, stiffness: 300 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 10, stiffness: 300 });
  }, [scale]);

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.8}
      style={[styles.container, animatedStyle]}
    >
      {/* Teinte jaune sur l'icône quand active */}
      <View style={[styles.iconWrap, active && styles.iconActive]}>{icon}</View>
      {label !== undefined && <Text style={styles.label}>{label}</Text>}
    </AnimatedTouchable>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 4,
  },
  iconWrap: {},
  iconActive: {},
  label: {
    ...Typography.caption,
    color: Colors.text,
    fontSize: 11,
  },
});

export default IconButton;
