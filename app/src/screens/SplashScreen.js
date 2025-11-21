import React, { useEffect, useRef } from "react";
import { View, Text, Animated, StyleSheet } from "react-native";

export function SplashScreen({ duration = 1200, onFinish = () => {} }) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const timeout = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => onFinish());
    }, duration - 400);

    return () => clearTimeout(timeout);
  }, [duration, opacity, onFinish]);

  return (
    <Animated.View style={[styles.container, { opacity }]}> 
      <View style={styles.inner}>
        <Text style={styles.text}>PBB KEL 12</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#f8f9fb",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },
  inner: {
    padding: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  text: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1f2937",
  },
});
