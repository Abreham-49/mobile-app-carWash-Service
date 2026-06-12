// app/index.tsx
import { useEffect } from "react";
import { useRouter } from "expo-router";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

export default function Splash() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => router.replace("/(auth)/login"), 2200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={["#0D1B2A", "#1A3150", "#0D1B2A"]}
      style={styles.root}
    >
      {/* Decorative rings */}
      <View style={styles.ringOuter} />
      <View style={styles.ringInner} />

      {/* Logo */}
      <Animated.View
        entering={FadeInDown.delay(100).springify()}
        style={styles.logoBox}
      >
        <LinearGradient colors={["#C9A84C", "#E8C96B"]} style={styles.logoGrad}>
          <Ionicons name="car-sport" size={36} color="#0D1B2A" />
        </LinearGradient>
      </Animated.View>

      {/* Brand name */}
      <Animated.Text entering={FadeInDown.delay(250)} style={styles.brandName}>
        AutoLux
      </Animated.Text>

      {/* Tagline */}
      <Animated.Text entering={FadeInDown.delay(400)} style={styles.tagline}>
        Premium Car Care, On Demand
      </Animated.Text>

      {/* Divider dots */}
      <Animated.View entering={FadeInDown.delay(550)} style={styles.dotsRow}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.dot, i === 1 && styles.dotActive]} />
        ))}
      </Animated.View>

      {/* Loader */}
      <Animated.View entering={FadeInUp.delay(700)} style={styles.loaderRow}>
        <ActivityIndicator color="#C9A84C" size="small" />
        <Text style={styles.loaderText}>Loading...</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Decorative */
  ringOuter: {
    position: "absolute",
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.08)",
  },
  ringInner: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.12)",
  },

  /* Logo */
  logoBox: {
    padding: 4,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: "rgba(201,168,76,0.4)",
    marginBottom: 24,
  },
  logoGrad: {
    width: 88,
    height: 88,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },

  /* Text */
  brandName: {
    color: "#C9A84C",
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: 6,
    textTransform: "uppercase",
  },
  tagline: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 13,
    marginTop: 8,
    letterSpacing: 0.5,
  },

  /* Dots */
  dotsRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 24,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  dotActive: {
    width: 20,
    backgroundColor: "#C9A84C",
  },

  /* Loader */
  loaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    position: "absolute",
    bottom: 60,
  },
  loaderText: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 13,
  },
});
