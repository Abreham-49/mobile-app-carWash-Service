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

import { Button, Card } from "../../src/components/UI";
import { colors, font, spacing } from "../../src/theme";
import API from "../../src/api/client";
import { saveToken } from "../../src/services/authStorage";

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);

    try {
      const res = await API.post("/login", {
        email,
        password,
      });

      const token = res.data.data.token;

      await saveToken(token);

      if (res.data.data.user.role === "admin") {
        router.replace("/Admin/dashboard");
      } else {
        router.replace("/home");
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const errors = err.response?.data?.errors;

        if (errors) {
          const firstError = Object.values(errors)[0]?.[0];
          setError(firstError);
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
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* HEADER */}
        <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>
        </Animated.View>

        {/* FORM */}
        <View style={styles.formContainer}>
          <Card>
            {/* EMAIL */}
            <Animated.View entering={FadeInDown.delay(200)}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
            </Animated.View>

            {/* PASSWORD WITH EYE ICON */}
            <Animated.View entering={FadeInDown.delay(300)}>
              <Text style={styles.label}>Password</Text>

              <View style={styles.passwordWrapper}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholder="••••••••"
                  style={[styles.input, { flex: 1 }]}
                />

                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color="#777"
                  />
                </TouchableOpacity>
              </View>
            </Animated.View>

            {/* ERROR */}
            {error ? <Text style={styles.error}>{error}</Text> : null}

            {/* BUTTON */}
            <Animated.View entering={FadeInDown.delay(400)}>
              <Button title="Login" loading={loading} onPress={handleLogin} />
            </Animated.View>
          </Card>

          {/* FOOTER */}
          <Animated.View entering={FadeInDown.delay(500)}>
            <Text style={styles.footer}>
              Don’t have an account?{" "}
              <Link href="/(auth)/register" style={styles.link}>
                Register
              </Link>
            </Text>
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.primary,
    padding: spacing.xl,
    paddingTop: 64,
    paddingBottom: 56,
  },

  title: {
    color: "#fff",
    fontSize: font.xxl,
    fontWeight: "700",
  },

  subtitle: {
    color: "rgba(255,255,255,0.85)",
    marginTop: 4,
  },
  
  formContainer: {
    padding: spacing.lg,
    marginTop: -spacing.xl,
  },

  label: {
    fontWeight: "800",
    marginBottom: 6,
    fontSize: font.sm,
    color: colors.muted,
  },

  input: {
    backgroundColor: "#F4F8FB",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },

  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F8FB",
    borderRadius: 10,
    paddingRight: 10,
    marginBottom: 12,
  },

  error: {
    color: colors.danger,
    fontSize: font.sm,
    marginBottom: spacing.sm,
  },

  footer: {
    textAlign: "center",
    color: colors.muted,
    marginTop: spacing.lg,
  },

  link: {
    color: colors.primary,
    fontWeight: "600",
  },
});
