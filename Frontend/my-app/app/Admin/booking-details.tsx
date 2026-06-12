// app/Admin/booking-details.tsx
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import API from "../../src/api/client";
import { useApp } from "../../src/context/AppContext";
import { ColorPalette } from "../../src/context/ThemeContext";

/* ── TYPES ──────────────────────────────────────── */
type BookingStatus = "pending" | "in_progress" | "completed" | "cancelled";

interface Booking {
  id?: number;
  status?: BookingStatus;
  booking_date?: string;
  booking_time?: string;
  customer?: { name?: string; email?: string; phone?: string };
  service?: { name?: string; price?: number; description?: string };
}

interface StatusMeta {
  color: string;
  bg: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
}

interface InfoRowProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
  delay?: number;
  C: ColorPalette;
}

interface SectionHeaderProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  C: ColorPalette;
}

/* ── HELPERS ─────────────────────────────────────── */
const STATUS_META: Record<string, StatusMeta> = {
  pending: {
    color: "#E8A838",
    bg: "rgba(232,168,56,0.12)",
    icon: "time-outline",
    label: "Pending",
  },
  in_progress: {
    color: "#5B9CF6",
    bg: "rgba(91,156,246,0.12)",
    icon: "refresh-circle-outline",
    label: "In Progress",
  },
  completed: {
    color: "#3DBE78",
    bg: "rgba(61,190,120,0.12)",
    icon: "checkmark-circle-outline",
    label: "Completed",
  },
  cancelled: {
    color: "#E85D5D",
    bg: "rgba(232,93,93,0.12)",
    icon: "close-circle-outline",
    label: "Cancelled",
  },
};

const getStatusMeta = (status?: string): StatusMeta =>
  STATUS_META[status ?? ""] ?? {
    color: "#888",
    bg: "rgba(136,136,136,0.1)",
    icon: "help-circle-outline",
    label: status ?? "—",
  };

/* ── SUB-COMPONENTS ─────────────────────────────── */
const SectionHeader = ({ icon, title, C }: SectionHeaderProps) => (
  <View style={styles.sectionHeader}>
    <Ionicons name={icon} size={15} color="#C9A84C" />
    <Text style={[styles.sectionLabel, { color: C.sub }]}>
      {title.toUpperCase()}
    </Text>
  </View>
);

const InfoRow = ({ icon, label, value, delay = 0, C }: InfoRowProps) => (
  <Animated.View
    entering={FadeInDown.delay(delay)}
    style={[styles.infoRow, { borderBottomColor: C.border }]}
  >
    <View style={[styles.infoIconBox, { backgroundColor: C.iconBg }]}>
      <Ionicons name={icon} size={16} color="#C9A84C" />
    </View>
    <View style={styles.infoTextBox}>
      <Text style={[styles.infoLabel, { color: C.sub }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: C.text }]}>{value}</Text>
    </View>
  </Animated.View>
);

/* ── SCREEN ─────────────────────────────────────── */
export default function BookingDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { C, t } = useApp();

  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const res = await API.get(`/bookings/${id}`);
      setBooking(res.data.data as Booking);
    } catch (e) {
      console.log(e);
    }
  };

  const statusMeta = getStatusMeta(booking?.status);

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      {/* HEADER */}
      <LinearGradient colors={["#0D1B2A", "#1A3150"]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#C9A84C" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.eyebrow}>BOOKING</Text>
            <Text style={styles.headerTitle}>{t.bookingDetails}</Text>
          </View>
          <View style={styles.idBadge}>
            <Text style={styles.idText}>#{booking?.id ?? "—"}</Text>
          </View>
        </View>

        {/* Status hero */}
        {booking && (
          <Animated.View
            entering={FadeInUp.delay(100)}
            style={[
              styles.statusHero,
              {
                backgroundColor: statusMeta.bg,
                borderColor: `${statusMeta.color}55`,
              },
            ]}
          >
            <Ionicons
              name={statusMeta.icon}
              size={26}
              color={statusMeta.color}
            />
            <Text style={[styles.statusHeroText, { color: statusMeta.color }]}>
              {statusMeta.label}
            </Text>
          </Animated.View>
        )}
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* CUSTOMER */}
        <SectionHeader C={C} icon="person-circle-outline" title={t.customer} />
        <View
          style={[
            styles.infoCard,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          <InfoRow
            C={C}
            icon="person-outline"
            label={t.name}
            value={booking?.customer?.name ?? "—"}
            delay={0}
          />
          <InfoRow
            C={C}
            icon="mail-outline"
            label={t.email}
            value={booking?.customer?.email ?? "—"}
            delay={50}
          />
          {booking?.customer?.phone && (
            <InfoRow
              C={C}
              icon="call-outline"
              label={t.phone}
              value={booking.customer.phone}
              delay={100}
            />
          )}
        </View>

        {/* SERVICE */}
        <SectionHeader C={C} icon="briefcase-outline" title={t.service} />
        <View
          style={[
            styles.infoCard,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          <InfoRow
            C={C}
            icon="construct-outline"
            label={t.service}
            value={booking?.service?.name ?? "—"}
            delay={0}
          />
          <InfoRow
            C={C}
            icon="cash-outline"
            label={t.price}
            value={booking?.service?.price ? `$${booking.service.price}` : "—"}
            delay={50}
          />
          {booking?.service?.description && (
            <InfoRow
              C={C}
              icon="document-text-outline"
              label={t.description}
              value={booking.service.description}
              delay={100}
            />
          )}
        </View>

        {/* SCHEDULE */}
        <SectionHeader C={C} icon="calendar-outline" title={t.schedule} />
        <View style={styles.scheduleRow}>
          <Animated.View
            entering={FadeInDown.delay(0)}
            style={[
              styles.scheduleCard,
              { backgroundColor: C.card, borderColor: C.border },
            ]}
          >
            <View
              style={[
                styles.scheduleIconBox,
                { backgroundColor: "rgba(91,156,246,0.12)" },
              ]}
            >
              <Ionicons name="calendar-outline" size={20} color="#5B9CF6" />
            </View>
            <Text style={[styles.scheduleLabel, { color: C.sub }]}>
              {t.date}
            </Text>
            <Text style={[styles.scheduleValue, { color: C.text }]}>
              {booking?.booking_date ?? "—"}
            </Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(80)}
            style={[
              styles.scheduleCard,
              { backgroundColor: C.card, borderColor: C.border },
            ]}
          >
            <View
              style={[
                styles.scheduleIconBox,
                { backgroundColor: "rgba(232,168,56,0.12)" },
              ]}
            >
              <Ionicons name="time-outline" size={20} color="#E8A838" />
            </View>
            <Text style={[styles.scheduleLabel, { color: C.sub }]}>
              {t.time}
            </Text>
            <Text style={[styles.scheduleValue, { color: C.text }]}>
              {booking?.booking_time ?? "—"}
            </Text>
          </Animated.View>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 56, paddingBottom: 24, paddingHorizontal: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(201,168,76,0.1)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerCenter: { flex: 1 },
  eyebrow: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2.5,
  },
  headerTitle: { color: "#fff", fontSize: 24, fontWeight: "800", marginTop: 2 },
  idBadge: {
    backgroundColor: "rgba(201,168,76,0.15)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.3)",
  },
  idText: { color: "#C9A84C", fontWeight: "700", fontSize: 13 },
  statusHero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  statusHeroText: { fontSize: 16, fontWeight: "800" },
  scrollContent: { paddingHorizontal: 16, paddingTop: 20 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
    marginTop: 6,
  },
  sectionLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 1.5 },
  infoCard: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  infoIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  infoTextBox: { flex: 1 },
  infoLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },
  infoValue: { fontSize: 14, fontWeight: "600", marginTop: 2 },
  scheduleRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  scheduleCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 6,
  },
  scheduleIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  scheduleLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginTop: 4,
  },
  scheduleValue: { fontSize: 15, fontWeight: "800", textAlign: "center" },
});
