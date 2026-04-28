import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { colors, font, radius, spacing } from "../theme/index";

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  loading,
  variant = "primary",
  disabled,
}: {
  title: string;
  onPress?: () => void;
  loading?: boolean;
  variant?: "primary" | "outline" | "danger";
  disabled?: boolean;
}) {
  const isOutline = variant === "outline";
  const isDanger = variant === "danger";
  const bg = isOutline ? "transparent" : isDanger ? colors.danger : colors.primary;
  const fg = isOutline ? colors.primary : colors.white;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: isOutline ? colors.primary : "transparent" },
        (pressed || disabled) && { opacity: 0.7 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Field({
  label,
  ...props
}: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        style={styles.input}
        {...props}
      />
    </View>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <View style={styles.state}>
      <ActivityIndicator color={colors.primary} size="large" />
      <Text style={styles.stateLabel}>{label}</Text>
    </View>
  );
}

export function EmptyState({
  title,
  hint,
}: {
  title: string;
  hint?: string;
}) {
  return (
    <View style={styles.state}>
      <View style={styles.stateIcon}>
        <Text style={{ fontSize: 28 }}>📭</Text>
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      {hint ? <Text style={styles.stateHint}>{hint}</Text> : null}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.state}>
      <View style={[styles.stateIcon, { backgroundColor: "#fee2e2" }]}>
        <Text style={{ fontSize: 28 }}>⚠️</Text>
      </View>
      <Text style={styles.stateTitle}>Something went wrong</Text>
      <Text style={styles.stateHint}>{message}</Text>
      {onRetry ? (
        <View style={{ marginTop: spacing.md, width: 160 }}>
          <Button title="Try again" variant="outline" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  button: {
    height: 50,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  buttonText: { fontSize: font.base, fontWeight: "600" },
  label: { fontSize: font.sm, color: colors.muted, marginBottom: 6, fontWeight: "500" },
  input: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
    color: colors.text,
    fontSize: font.base,
  },
  state: { alignItems: "center", justifyContent: "center", padding: spacing.xl },
  stateIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: "#e0f2fe",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  stateLabel: { color: colors.muted, marginTop: spacing.md },
  stateTitle: { fontSize: font.base, fontWeight: "600", color: colors.text },
  stateHint: { color: colors.muted, marginTop: 4, textAlign: "center" },
});
