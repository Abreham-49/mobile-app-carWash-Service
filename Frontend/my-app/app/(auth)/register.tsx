// app/(auth)/register.tsx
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
  TextInputProps,
  TouchableOpacity,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import axios from "axios";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import API from "../../src/api/client";
import { useApp } from "../../src/context/AppContext";
import { ColorPalette } from "../../src/context/ThemeContext";

/* ── FIELD COMPONENTS ────────────────────────────── */
interface FieldProps extends TextInputProps {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  C: ColorPalette;
}

const Field = ({ label, icon, C, ...props }: FieldProps) => (
  <View style={{ marginBottom: 4 }}>
    <Text style={[styles.label, { color: C.sub }]}>{label}</Text>
    <View
      style={[
        styles.inputRow,
        { backgroundColor: C.input, borderColor: C.inputBorder },
      ]}
    >
      <Ionicons name={icon} size={18} color={C.gold} />
      <TextInput
        style={[styles.input, { color: C.text }]}
        placeholderTextColor={C.placeholder}
        {...props}
      />
    </View>
  </View>
);

interface PasswordFieldProps {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  show: boolean;
  onToggle: () => void;
  placeholder?: string;
  C: ColorPalette;
}

const PasswordField = ({
  label,
  value,
  onChangeText,
  show,
  onToggle,
  placeholder,
  C,
}: PasswordFieldProps) => (
  <View style={{ marginBottom: 4 }}>
    <Text style={[styles.label, { color: C.sub }]}>{label}</Text>
    <View
      style={[
        styles.inputRow,
        { backgroundColor: C.input, borderColor: C.inputBorder },
      ]}
    >
      <Ionicons name="lock-closed-outline" size={18} color={C.gold} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!show}
        placeholder={placeholder || "••••••••"}
        placeholderTextColor={C.placeholder}
        style={[styles.input, { color: C.text }]}
      />
      <TouchableOpacity onPress={onToggle}>
        <Ionicons
          name={show ? "eye-off-outline" : "eye-outline"}
          size={20}
          color={C.sub}
        />
      </TouchableOpacity>
    </View>
  </View>
);

/* ── MAIN COMPONENT ─────────────────────────────── */
export default function RegisterScreen() {
  const router = useRouter();
  const { C, t } = useApp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
          setError(
            (Object.values(errors)[0] as string[])?.[0] || "Login failed",
          );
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
            <Text style={styles.heroTitle}>{t.createAccount}</Text>
            <Text style={styles.heroSub}>{t.joinUs}</Text>
          </Animated.View>
        </LinearGradient>

        {/* FORM CARD */}
        <View
          style={[
            styles.formCard,
            { backgroundColor: C.cardSolid, borderColor: C.border },
          ]}
        >
          <Animated.View entering={FadeInDown.delay(200)}>
            <Field
              C={C}
              label={t.fullName}
              icon="person-outline"
              value={name}
              onChangeText={setName}
              placeholder="John Doe"
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(280)}>
            <Field
              C={C}
              label={t.email}
              icon="mail-outline"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(360)}>
            <PasswordField
              C={C}
              label={t.password}
              value={password}
              onChangeText={setPassword}
              show={showPassword}
              onToggle={() => setShowPassword((p) => !p)}
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(440)}>
            <PasswordField
              C={C}
              label={t.confirmPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              show={showConfirm}
              onToggle={() => setShowConfirm((p) => !p)}
            />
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
          <Animated.View entering={FadeInDown.delay(520)}>
            <TouchableOpacity onPress={handleRegister} disabled={loading}>
              <LinearGradient
                colors={["#C9A84C", "#E8C96B"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.btn}
              >
                <Text style={styles.btnText}>
                  {loading ? t.processing : t.register}
                </Text>
                {!loading && (
                  <Ionicons name="arrow-forward" size={18} color="#0D1B2A" />
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* FOOTER */}
          <Animated.View entering={FadeInDown.delay(580)} style={styles.footer}>
            <Text style={[styles.footerText, { color: C.sub }]}>
              {t.haveAccount}{" "}
            </Text>
            <Link href="/(auth)/login">
              <Text style={[styles.link, { color: C.gold }]}>{t.login}</Text>
            </Link>
          </Animated.View>
        </View>

        <View style={{ height: 40 }} />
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
    marginTop: 12,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
  },
  input: { flex: 1, fontSize: 14 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(232,93,93,0.08)",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
    marginBottom: 4,
  },
  errorText: { color: "#E85D5D", fontSize: 13, flex: 1 },
  btn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    borderRadius: 13,
    paddingVertical: 15,
    marginTop: 16,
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
