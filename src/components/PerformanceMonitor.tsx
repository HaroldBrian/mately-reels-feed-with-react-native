import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors } from "../utils";

interface PerformanceMonitorProps {
  ttff?: number | null; // Time To First Frame en ms
  currentIndex?: number;
}

const PerformanceMonitor = React.memo(function PerformanceMonitor({
  ttff,
  currentIndex,
}: PerformanceMonitorProps) {
  if (!__DEV__) return null;

  const [fps, setFps] = useState(60);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const measure = (now: number) => {
      frameCountRef.current++;
      const elapsed = now - lastTimeRef.current;
      if (elapsed >= 1000) {
        setFps(Math.round((frameCountRef.current * 1000) / elapsed));
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }
      rafRef.current = requestAnimationFrame(measure);
    };
    rafRef.current = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const fpsColor =
    fps >= 55 ? Colors.success : fps >= 30 ? Colors.primary : "#FF4655";

  return (
    <View style={styles.container} pointerEvents="none">
      <Text style={[styles.metric, { color: fpsColor }]}>FPS {fps}</Text>
      {ttff != null && (
        <Text style={styles.metric}>TTFF {Math.round(ttff)}ms</Text>
      )}
      {currentIndex != null && (
        <Text style={styles.metric}>IDX {currentIndex}</Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 60,
    left: 12,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 6,
    padding: 6,
    gap: 2,
  },
  metric: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.text,
    fontVariant: ["tabular-nums"],
  },
});

export default PerformanceMonitor;
