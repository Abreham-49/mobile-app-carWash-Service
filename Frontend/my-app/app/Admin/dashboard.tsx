// app/Admin/dashboard.tsx

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { useEffect, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useRouter } from "expo-router";
import API from "../../src/api/client";
import { removeToken } from "../../src/services/authStorage";
import { useApp } from "../../src/context/AppContext";
import { ColorPalette } from "../../src/context/ThemeContext";

/* ── TYPES ──────────────────────────────────────── */
interface DashStats {
  services: number;
  bookings: number;
  customers: number;
  revenue: number;
}

interface BookingItem {
  id: number;
  service?: { price?: number };
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  accent: string;
  C: ColorPalette;
}

interface QuickCardProps {
  title: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
  C: ColorPalette;
}

interface ActivityRowProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  time: string;
  color: string;
  C: ColorPalette;
  last?: boolean;
}

/* ── SUB-COMPONENTS ─────────────────────────────── */
const StatCard = ({ title, value, icon, accent, C }: StatCardProps) => (
  <View
    style={[
      styles.statCard,
      { backgroundColor: C.card, borderColor: C.border },
    ]}
  >
    <View
      style={[
        styles.statIconBox,
        { backgroundColor: `${accent}18`, borderColor: `${accent}33` },
      ]}
    >
      <Ionicons name={icon} size={20} color={accent} />
    </View>

    <Text style={[styles.statValue, { color: C.text }]}>{value}</Text>

    <Text style={[styles.statTitle, { color: C.sub }]}>{title}</Text>

    <View style={[styles.statAccentBar, { backgroundColor: accent }]} />
  </View>
);

const QuickCard = ({ title, icon, onPress, C }: QuickCardProps) => (
  <TouchableOpacity
    style={[
      styles.quickCard,
      { backgroundColor: C.card, borderColor: C.border },
    ]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <View style={[styles.quickIconBox, { backgroundColor: C.iconBg }]}>
      <Ionicons name={icon} size={22} color="#C9A84C" />
    </View>

    <Text style={[styles.quickText, { color: C.text }]}>{title}</Text>

    <Ionicons name="chevron-forward" size={14} color={C.sub} />
  </TouchableOpacity>
);

const ActivityRow = ({
  icon,
  label,
  time,
  color,
  C,
  last,
}: ActivityRowProps) => (
  <View
    style={[
      styles.activityItem,
      {
        borderBottomColor: last ? "transparent" : C.border,
      },
    ]}
  >
    <View
      style={[
        styles.activityDot,
        {
          backgroundColor: `${color}18`,
          borderColor: `${color}33`,
        },
      ]}
    >
      <Ionicons name={icon} size={15} color={color} />
    </View>

    <View style={{ flex: 1 }}>
      <Text style={[styles.activityText, { color: C.text }]}>{label}</Text>

      <Text style={[styles.activityTime, { color: C.sub }]}>{time}</Text>
    </View>
  </View>
);

/* ── SCREEN ─────────────────────────────────────── */
export default function AdminDashboard() {
  const router = useRouter();
  const { C, t, user, clearUser } = useApp();

  const [logoutVisible, setLogoutVisible] = useState(false);

  const [stats, setStats] = useState<DashStats>({
    services: 0,
    bookings: 0,
    customers: 0,
    revenue: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [servicesRes, bookingsRes, customersRes] = await Promise.all([
        API.get("/services"),
        API.get("/bookings"),
        API.get("/customers"),
      ]);

      const allBookings: BookingItem[] = bookingsRes.data.data;

      const revenue = allBookings.reduce(
        (sum, b) => sum + (b.service?.price || 0),
        0,
      );

      setStats({
        services: servicesRes.data.data.length,
        bookings: allBookings.length,
        customers: customersRes.data.data.length,
        revenue,
      });
    } catch (e) {
      console.log(e);
    }
  };

  const handleLogout = async () => {
    await removeToken();
    clearUser();
    router.replace("/");
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: C.bg }]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── HEADER ──────────────────────────────── */}
      <LinearGradient colors={["#0D1B2A", "#1A3150"]} style={styles.header}>
        <Animated.View entering={FadeInDown.delay(50)} style={styles.headerRow}>
          <View>
            <View style={styles.adminBadge}>
              <Ionicons name="shield-checkmark" size={11} color="#C9A84C" />

              <Text style={styles.adminBadgeText}>ADMIN</Text>
            </View>

            <Text style={styles.headerTitle}>{t.dashboard}</Text>

            <Text style={styles.headerSub}>
              {t.welcome}, {user?.name?.split(" ")[0] || "Admin"} 👋
            </Text>
          </View>

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => setLogoutVisible(true)}
          >
            <Ionicons name="log-out-outline" size={20} color="#E85D5D" />
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>

      {/* ── STATS GRID ──────────────────────────── */}
      <Animated.View entering={FadeInDown.delay(100)} style={styles.section}>
        <Text style={[styles.sectionLabel, { color: C.sub }]}>
          {t.overview}
        </Text>

        <View style={styles.statsGrid}>
          <StatCard
            C={C}
            title={t.services}
            value={stats.services}
            icon="construct-outline"
            accent="#C9A84C"
          />

          <StatCard
            C={C}
            title={t.bookings}
            value={stats.bookings}
            icon="calendar-outline"
            accent="#3DBE78"
          />

          <StatCard
            C={C}
            title={t.customers}
            value={stats.customers}
            icon="people-outline"
            accent="#5B9CF6"
          />

          <StatCard
            C={C}
            title={t.revenue}
            value={`$${stats.revenue}`}
            icon="cash-outline"
            accent="#E8A838"
          />
        </View>
      </Animated.View>

      {/* ── QUICK ACTIONS ───────────────────────── */}
      <Animated.View entering={FadeInDown.delay(200)} style={styles.section}>
        <Text style={[styles.sectionLabel, { color: C.sub }]}>
          {t.quickActions}
        </Text>

        <View style={styles.quickList}>
          <QuickCard
            C={C}
            title={t.manageServices}
            icon="construct-outline"
            onPress={() => router.push("/Admin/services")}
          />

          <QuickCard
            C={C}
            title={t.viewBookings}
            icon="calendar-outline"
            onPress={() => router.push("/Admin/bookings")}
          />

          <QuickCard
            C={C}
            title={t.customers}
            icon="people-outline"
            onPress={() => router.push("/Admin/customers")}
          />
        </View>
      </Animated.View>

      {/* ── RECENT ACTIVITY ─────────────────────── */}
      <Animated.View entering={FadeInDown.delay(300)} style={styles.section}>
        <Text style={[styles.sectionLabel, { color: C.sub }]}>
          {t.recentActivity}
        </Text>

        <View
          style={[
            styles.activityCard,
            {
              backgroundColor: C.card,
              borderColor: C.border,
            },
          ]}
        >
          <ActivityRow
            C={C}
            icon="checkmark-circle"
            label={t.newBookingCreated}
            time={`2 ${t.minAgo}`}
            color="#3DBE78"
          />

          <ActivityRow
            C={C}
            icon="person-add"
            label={t.newCustomerRegistered}
            time={`14 ${t.minAgo}`}
            color="#5B9CF6"
          />

          <ActivityRow
            C={C}
            icon="cash"
            label={t.paymentReceived}
            time={`1 ${t.hrAgo}`}
            color="#C9A84C"
            last
          />
        </View>
      </Animated.View>

      {/* ── LOGOUT MODAL ───────────────────────── */}
      <Modal
        visible={logoutVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            entering={FadeInDown.springify()}
            style={[
              styles.logoutModal,
              {
                backgroundColor: C.card,
                borderColor: C.border,
              },
            ]}
          >
            <View style={styles.logoutIconBox}>
              <Ionicons name="log-out-outline" size={28} color="#E85D5D" />
            </View>

            <Text style={[styles.logoutTitle, { color: C.text }]}>
              {t.logout}
            </Text>

            <Text style={[styles.logoutMessage, { color: C.sub }]}>
              {t.logoutConfirm}
            </Text>

            <View style={styles.logoutActions}>
              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  {
                    backgroundColor: C.input,
                    borderColor: C.border,
                  },
                ]}
                onPress={() => setLogoutVisible(false)}
              >
                <Text style={[styles.cancelBtnText, { color: C.text }]}>
                  {t.cancel}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmLogoutBtn}
                onPress={handleLogout}
              >
                <Text style={styles.confirmLogoutText}>{t.logout}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  /* HEADER */
  header: {
    paddingTop: 56,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(201,168,76,0.12)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.3)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 10,
  },

  adminBadgeText: {
    color: "#C9A84C",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  headerSub: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
    marginTop: 4,
  },

  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(232,93,93,0.1)",
    borderWidth: 1,
    borderColor: "rgba(232,93,93,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },

  /* SECTIONS */
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 12,
  },

  /* STATS */
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  statCard: {
    width: "47.5%",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    overflow: "hidden",
    position: "relative",
  },

  statIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  statValue: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  statTitle: {
    fontSize: 12,
    marginTop: 3,
    fontWeight: "500",
  },

  statAccentBar: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 3,
    height: "100%",
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
  },

  /* QUICK */
  quickList: {
    gap: 10,
  },

  quickCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },

  quickIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  quickText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
  },

  /* ACTIVITY */
  activityCard: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: "hidden",
  },

  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    borderBottomWidth: 1,
  },

  activityDot: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  activityText: {
    fontSize: 13,
    fontWeight: "600",
  },

  activityTime: {
    fontSize: 11,
    marginTop: 2,
  },

  /* MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  logoutModal: {
    width: "100%",
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
  },

  logoutIconBox: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: "rgba(232,93,93,0.12)",
    borderWidth: 1,
    borderColor: "rgba(232,93,93,0.25)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  logoutTitle: {
    fontSize: 22,
    fontWeight: "800",
  },

  logoutMessage: {
    marginTop: 10,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },

  logoutActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 26,
    width: "100%",
  },

  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },

  cancelBtnText: {
    fontWeight: "700",
    fontSize: 14,
  },

  confirmLogoutBtn: {
    flex: 1,
    backgroundColor: "#E85D5D",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },

  confirmLogoutText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },
});
