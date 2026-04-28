import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import API from "../../src/api/client";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useRouter } from "expo-router";
import { removeToken } from "../../src/services/authStorage";
import { BlurView } from "expo-blur";

export default function AdminDashboard() {
  const router = useRouter();

  const [stats, setStats] = useState({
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
      const [services, bookings, customers] = await Promise.all([
        API.get("/services"),
        API.get("/bookings"),
        API.get("/customers"),
      ]);

      const allBookings = bookings.data.data;

      const revenue = allBookings.reduce(
        (sum, b) => sum + (b.service?.price || 0),
        0
      );

      setStats({
        services: services.data.data.length,
        bookings: allBookings.length,
        customers: customers.data.data.length,
        revenue,
      });
    } catch (e) {
      console.log(e);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await removeToken();
          router.replace("/");
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ================= HEADER ================= */}
      <LinearGradient colors={["#4facfe", "#00f2fe"]} style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Admin Dashboard 🚀</Text>
            <Text style={styles.subtitle}>Manage your system efficiently</Text>
          </View>

          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* ================= STATS (GLASS CONTAINER) ================= */}
      <BlurView intensity={80} tint="light" style={styles.glassContainer}>
        <View style={styles.statsContainer}>
          <StatCard
            title="Services"
            value={stats.services}
            icon="construct-outline"
            colors={["#43e97b", "#38f9d7"]}
          />
          <StatCard
            title="Bookings"
            value={stats.bookings}
            icon="calendar-outline"
            colors={["#fa709a", "#fee140"]}
          />
          <StatCard
            title="Customers"
            value={stats.customers}
            icon="people-outline"
            colors={["#a18cd1", "#fbc2eb"]}
          />
          <StatCard
            title="Revenue"
            value={`$${stats.revenue}`}
            icon="cash-outline"
            colors={["#30cfd0", "#330867"]}
          />
        </View>
      </BlurView>

      {/* ================= QUICK ACTIONS ================= */}
      <Text style={styles.section}>Quick Actions</Text>

      <BlurView intensity={70} tint="light" style={styles.glassContainer}>
        <Animated.View entering={FadeInDown.delay(100)}>
          <View style={styles.quickGrid}>
            <QuickCard
              title="Services"
              icon="construct-outline"
              onPress={() => router.push("/Admin/services")}
            />
            <QuickCard
              title="Bookings"
              icon="calendar-outline"
              onPress={() => router.push("/Admin/bookings")}
            />
            <QuickCard
              title="Customers"
              icon="people-outline"
              onPress={() => router.push("/Admin/customers")}
            />
          </View>
        </Animated.View>
      </BlurView>

      {/* ================= RECENT ACTIVITY (NEW UX) ================= */}
      <Text style={styles.section}>Recent Activity</Text>

      <BlurView intensity={60} tint="light" style={styles.activityCard}>
        <View style={styles.activityItem}>
          <Ionicons name="checkmark-circle" size={20} color="#2ecc71" />
          <Text style={styles.activityText}>New booking created</Text>
        </View>

        <View style={styles.activityItem}>
          <Ionicons name="person-add" size={20} color="#3498db" />
          <Text style={styles.activityText}>New customer registered</Text>
        </View>

        <View style={styles.activityItem}>
          <Ionicons name="cash" size={20} color="#f39c12" />
          <Text style={styles.activityText}>Payment received</Text>
        </View>
      </BlurView>
    </ScrollView>
  );
}

/* ================= COMPONENTS ================= */

const StatCard = ({ title, value, icon, colors }) => (
  <LinearGradient colors={colors} style={styles.statCard}>
    <Ionicons name={icon} size={24} color="#fff" />
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statTitle}>{title}</Text>
  </LinearGradient>
);

const QuickCard = ({ title, icon, onPress }) => (
  <TouchableOpacity style={styles.quickCard} onPress={onPress}>
    <Ionicons name={icon} size={26} color="#0B5ED7" />
    <Text style={styles.quickText}>{title}</Text>
  </TouchableOpacity>
);

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF5FF",
  },

  header: {
    padding: 25,
    paddingTop: 60,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
  },

  subtitle: {
    color: "#EAF2FF",
    marginTop: 4,
  },

  glassContainer: {
    margin: 12,
    borderRadius: 20,
    overflow: "hidden",
    padding: 10,
  },

  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  statCard: {
    width: "48%",
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },

  statValue: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 8,
  },

  statTitle: {
    color: "#fff",
    fontSize: 12,
  },

  section: {
    marginLeft: 16,
    marginTop: 12,
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },

  quickGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
  },

  quickCard: {
    width: "30%",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 16,
    alignItems: "center",
    elevation: 3,
  },

  quickText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: "600",
  },

  activityCard: {
    margin: 12,
    padding: 14,
    borderRadius: 18,
  },

  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  activityText: {
    marginLeft: 10,
    fontSize: 13,
    color: "#333",
  },
});