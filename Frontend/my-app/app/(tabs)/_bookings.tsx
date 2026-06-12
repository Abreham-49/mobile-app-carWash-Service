// app/(tabs)/bookings.tsx
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import API from "../../src/api/client";
import { useApp } from "../../src/context/AppContext";

/* ── TYPES ──────────────────────────────────────── */
type BookingStatus = "pending" | "in_progress" | "completed" | "cancelled";

interface Booking {
  id: number;
  status: BookingStatus;
  booking_date: string;
  booking_time: string;
  service?: { name?: string };
}

interface StatusCfg {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  color: string;
  bg: string;
  border: string;
}

const STATUS_CONFIG: Record<string, StatusCfg> = {
  pending: {
    label: "Pending",
    icon: "time-outline",
    color: "#E8A838",
    bg: "rgba(232,168,56,0.1)",
    border: "rgba(232,168,56,0.25)",
  },
  in_progress: {
    label: "In Progress",
    icon: "refresh-circle-outline",
    color: "#5B9CF6",
    bg: "rgba(91,156,246,0.1)",
    border: "rgba(91,156,246,0.25)",
  },
  completed: {
    label: "Completed",
    icon: "checkmark-circle-outline",
    color: "#3DBE78",
    bg: "rgba(61,190,120,0.1)",
    border: "rgba(61,190,120,0.25)",
  },
  cancelled: {
    label: "Cancelled",
    icon: "close-circle-outline",
    color: "#E85D5D",
    bg: "rgba(232,93,93,0.1)",
    border: "rgba(232,93,93,0.25)",
  },
};

const getStatusCfg = (status: string): StatusCfg =>
  STATUS_CONFIG[status] ?? STATUS_CONFIG.cancelled;

/* ── SCREEN ─────────────────────────────────────── */
export default function BookingList() {
  const { C, t } = useApp();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");

  const TABS = ["All", t.pending, t.completed, t.cancelled];

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const res = await API.get("/bookings");
      setBookings(res.data.data as Booking[]);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  const filtered =
    activeTab === "All"
      ? bookings
      : bookings.filter((b) => {
          const cfg = getStatusCfg(b.status);
          return cfg.label.toLowerCase() === activeTab.toLowerCase();
        });

  const renderItem = ({ item, index }: { item: Booking; index: number }) => {
    const cfg = getStatusCfg(item.status);
    return (
      <Animated.View entering={FadeInDown.delay(index * 80).springify()}>
        <View
          style={[
            styles.card,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          {/* Left color bar */}
          <View style={[styles.cardBar, { backgroundColor: cfg.color }]} />

          <View style={styles.cardBody}>
            {/* Top row */}
            <View style={styles.cardTop}>
              <View
                style={[
                  styles.iconBox,
                  {
                    backgroundColor: C.iconBg,
                    borderColor: "rgba(201,168,76,0.2)",
                  },
                ]}
              >
                <Ionicons name="car-sport-outline" size={20} color="#C9A84C" />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.cardTitle, { color: C.text }]}
                  numberOfLines={1}
                >
                  {item.service?.name || t.service}
                </Text>
                <Text style={[styles.cardSub, { color: C.sub }]}>
                  #{item.id}
                </Text>
              </View>
              {/* Status pill */}
              <View
                style={[
                  styles.statusPill,
                  { backgroundColor: cfg.bg, borderColor: cfg.border },
                ]}
              >
                <Ionicons name={cfg.icon} size={12} color={cfg.color} />
                <Text style={[styles.statusText, { color: cfg.color }]}>
                  {cfg.label}
                </Text>
              </View>
            </View>

            {/* Divider */}
            <View style={[styles.divider, { backgroundColor: C.divider }]} />

            {/* Details row */}
            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <Ionicons name="calendar-outline" size={14} color={C.sub} />
                <Text style={[styles.detailText, { color: C.sub }]}>
                  {item.booking_date || "—"}
                </Text>
              </View>
              <View style={[styles.detailDot, { backgroundColor: C.sub }]} />
              <View style={styles.detailItem}>
                <Ionicons name="time-outline" size={14} color={C.sub} />
                <Text style={[styles.detailText, { color: C.sub }]}>
                  {item.booking_time || "—"}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      {/* HERO */}
      <View style={[styles.hero, { backgroundColor: C.bg }]}>
        <Text style={[styles.heroTitle, { color: C.text }]}>
          {t.myBookings}
        </Text>
        <Text style={[styles.heroSub, { color: C.sub }]}>{t.trackManage}</Text>
        <View style={styles.heroBadge}>
          <Ionicons name="layers-outline" size={13} color="#C9A84C" />
          <Text style={styles.heroBadgeText}>
            {bookings.length} {t.total}
          </Text>
        </View>
      </View>

      {/* TABS */}
      <View style={styles.tabsWrapper}>
        <View
          style={[
            styles.tabs,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: C.sub },
                  activeTab === tab && styles.tabTextActive,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* BODY */}
      {loading ? (
        <ActivityIndicator color="#C9A84C" style={{ marginTop: 40 }} />
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <View
            style={[
              styles.emptyIcon,
              {
                backgroundColor: C.iconBg,
                borderColor: "rgba(201,168,76,0.2)",
              },
            ]}
          >
            <Ionicons name="calendar-outline" size={36} color="#C9A84C" />
          </View>
          <Text style={[styles.emptyTitle, { color: C.text }]}>
            {t.noBookings}
          </Text>
          <Text style={[styles.emptySub, { color: C.sub }]}>
            {activeTab !== "All" ? `${activeTab} ` : ""}
            {t.noBookings.toLowerCase()}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(i) => i.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20 },
  heroTitle: { fontSize: 26, fontWeight: "800", letterSpacing: 0.4 },
  heroSub: { fontSize: 13, marginTop: 4 },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    alignSelf: "flex-start",
    backgroundColor: "rgba(201,168,76,0.1)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.25)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  heroBadgeText: { color: "#C9A84C", fontSize: 12, fontWeight: "600" },
  tabsWrapper: { paddingHorizontal: 16, marginBottom: 8 },
  tabs: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    gap: 2,
  },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: "center" },
  tabActive: {
    backgroundColor: "rgba(201,168,76,0.15)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.3)",
  },
  tabText: { fontSize: 11, fontWeight: "600" },
  tabTextActive: { color: "#C9A84C" },
  list: { padding: 16, paddingTop: 8 },
  card: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 12,
    overflow: "hidden",
  },
  cardBar: { width: 4, alignSelf: "stretch" },
  cardBody: { flex: 1, padding: 14 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitle: { fontWeight: "700", fontSize: 14 },
  cardSub: { fontSize: 12, marginTop: 2 },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusText: { fontSize: 11, fontWeight: "700" },
  divider: { height: 1, marginVertical: 12 },
  detailsRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  detailItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  detailText: { fontSize: 12 },
  detailDot: { width: 3, height: 3, borderRadius: 2, opacity: 0.4 },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 60,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700" },
  emptySub: {
    fontSize: 13,
    marginTop: 6,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
