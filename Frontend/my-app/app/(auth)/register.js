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

import { Button, Card, Field } from "../../src/components/UI";
import { colors, font, spacing } from "../../src/theme";
import API from "../../src/api/client";

export default function RegisterScreen() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRegister = async () => {
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await API.post("/register", {
        name,
        email,
        password,
        password_confirmation: confirmPassword,
      });

      router.replace("/(auth)/login");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const errors = err.response?.data?.errors;

        if (errors) {
          const firstError = Object.values(errors)[0]?.[0];
          setError(firstError);
        } else {
          setError(err.response?.data?.message || "Registration failed");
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
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join us today</Text>
        </Animated.View>

        {/* FORM */}
        <View style={styles.formContainer}>
          <Card>
            {/* NAME */}
            <Animated.View entering={FadeInDown.delay(200)}>
              <Field
                label="Full Name"
                
                value={name}
                onChangeText={setName}
                placeholder="John Doe"
              />
            </Animated.View>

            {/* EMAIL */}
            <Animated.View entering={FadeInDown.delay(300)}>
              <Field
                label="Email"
                
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="you@example.com"
              />
            </Animated.View>

            {/* PASSWORD */}
            <Animated.View entering={FadeInDown.delay(400)}>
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

            {/* CONFIRM PASSWORD */}
            <Animated.View entering={FadeInDown.delay(500)}>
              <Text style={styles.label}>Confirm Password</Text>

              <View style={styles.passwordWrapper}>
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirm}
                  placeholder="••••••••"
                  style={[styles.input, { flex: 1 }]}
                />

                <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                  <Ionicons
                    name={showConfirm ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color="#777"
                  />
                </TouchableOpacity>
              </View>
            </Animated.View>

            {/* ERROR */}
            {error ? <Text style={styles.error}>{error}</Text> : null}

            {/* BUTTON */}
            <Animated.View entering={FadeInDown.delay(600)}>
              <Button
                title="Register"
                loading={loading}
                onPress={handleRegister}
              />
            </Animated.View>
          </Card>

          {/* FOOTER */}
          <Animated.View entering={FadeInDown.delay(700)}>
            <Text style={styles.footer}>
              Already have an account?{" "}
              <Link href="/(auth)/login" style={styles.link}>
                Login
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
    padding: 12,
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
