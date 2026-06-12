// app/(auth)/login.tsx
import { useState } from "react";
import { useRouter, Link } from "expo-router";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import axios from "axios";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import API from "../../src/api/client";
import { saveToken } from "../../src/services/authStorage";
import { useApp } from "../../src/context/AppContext";

export default function LoginScreen() {
  const router = useRouter();
  const { C, t, refreshUser } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await API.post("/login", { email, password });
      const token: string = res.data.data.token;
      await saveToken(token);
      // Refresh global user so all screens have it immediately
      await refreshUser();
      if (res.data.data.user.role === "admin") {
        router.replace("/Admin/dashboard");
      } else {
        router.replace("/home");
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const errors = err.response?.data?.errors;
        if (errors) {
          setError(
            (Object.values(errors)[0] as string[])?.[0] || "Login failed",
          );
        } else {
          setError(err.response?.data?.message || "Login failed");
        }
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: C.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* HERO */}
        <LinearGradient colors={["#0D1B2A", "#1A3150"]} style={styles.hero}>
          <Animated.View entering={FadeInDown.delay(100)}>
            <View style={styles.logoBadge}>
              <Ionicons name="car-sport" size={22} color="#C9A84C" />
              <Text style={styles.logoText}>AutoLux</Text>
            </View>
            <Text style={styles.heroTitle}>{t.welcomeBack}</Text>
            <Text style={styles.heroSub}>{t.signInContinue}</Text>
          </Animated.View>
        </LinearGradient>

        {/* FORM CARD */}
        <View
          style={[
            styles.formCard,
            { backgroundColor: C.cardSolid, borderColor: C.border },
          ]}
        >
          {/* EMAIL */}
          <Animated.View entering={FadeInDown.delay(200)}>
            <Text style={[styles.label, { color: C.sub }]}>{t.email}</Text>
            <View
              style={[
                styles.inputRow,
                { backgroundColor: C.input, borderColor: C.inputBorder },
              ]}
            >
              <Ionicons name="mail-outline" size={18} color={C.gold} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={C.placeholder}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[styles.input, { color: C.text }]}
              />
            </View>
          </Animated.View>

          {/* PASSWORD */}
          <Animated.View entering={FadeInDown.delay(300)}>
            <Text style={[styles.label, { color: C.sub }]}>{t.password}</Text>
            <View
              style={[
                styles.inputRow,
                { backgroundColor: C.input, borderColor: C.inputBorder },
              ]}
            >
              <Ionicons name="lock-closed-outline" size={18} color={C.gold} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="••••••••"
                placeholderTextColor={C.placeholder}
                style={[styles.input, { color: C.text }]}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={C.sub}
                />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* FORGOT */}
          <Animated.View
            entering={FadeInDown.delay(350)}
            style={styles.forgotRow}
          >
            <TouchableOpacity>
              <Text style={[styles.forgot, { color: C.gold }]}>
                {t.forgotPassword}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* ERROR */}
          {error ? (
            <Animated.View
              entering={FadeInDown}
              style={[styles.errorBox, { borderColor: C.dangerBorder }]}
            >
              <Ionicons name="alert-circle-outline" size={15} color="#E85D5D" />
              <Text style={styles.errorText}>{error}</Text>
            </Animated.View>
          ) : null}

          {/* BUTTON */}
          <Animated.View entering={FadeInDown.delay(400)}>
            <TouchableOpacity onPress={handleLogin} disabled={loading}>
              <LinearGradient
                colors={["#C9A84C", "#E8C96B"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.btn}
              >
                {loading ? (
                  <Text style={styles.btnText}>{t.processing}</Text>
                ) : (
                  <>
                    <Text style={styles.btnText}>{t.login}</Text>
                    <Ionicons name="arrow-forward" size={18} color="#0D1B2A" />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* FOOTER */}
          <Animated.View entering={FadeInDown.delay(500)} style={styles.footer}>
            <Text style={[styles.footerText, { color: C.sub }]}>
              {t.noAccount}{" "}
            </Text>
            <Link href="/(auth)/register">
              <Text style={[styles.link, { color: C.gold }]}>{t.register}</Text>
            </Link>
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: { paddingTop: 70, paddingBottom: 60, paddingHorizontal: 24 },
  logoBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
  },
  logoText: {
    color: "#C9A84C",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  heroTitle: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  heroSub: { color: "rgba(255,255,255,0.5)", fontSize: 14, marginTop: 6 },
  formCard: {
    marginHorizontal: 16,
    marginTop: -28,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 8,
    marginTop: 4,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 4,
    gap: 10,
  },
  input: { flex: 1, fontSize: 14 },
  forgotRow: { alignItems: "flex-end", marginTop: 6, marginBottom: 16 },
  forgot: { fontSize: 12, fontWeight: "600" },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(232,93,93,0.08)",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  errorText: { color: "#E85D5D", fontSize: 13, flex: 1 },
  btn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    borderRadius: 13,
    paddingVertical: 15,
    marginTop: 4,
  },
  btnText: {
    color: "#0D1B2A",
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  footerText: { fontSize: 13 },
  link: { fontSize: 13, fontWeight: "700" },
});
