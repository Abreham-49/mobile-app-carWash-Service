import { useEffect } from "react";
import { useRouter } from "expo-router";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { colors, font } from "../src/theme";

export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.push("/(auth)/login"), 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <View style={styles.root}>
      <View style={styles.logo}>
        <Text style={{ fontSize: 40 }}>💧</Text>
      </View>
      <Text style={styles.title}>AquaShine</Text>
      <Text style={styles.subtitle}>Premium car wash, on demand</Text>
      <ActivityIndicator color="#fff" style={{ marginTop: 32 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: { color: "#fff", fontSize: font.xxxl, fontWeight: "700" },
  subtitle: { color: "rgba(255,255,255,0.85)", marginTop: 6 },
});
