import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useEffect, useState } from "react";
import API from "../../src/api/client";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import Animated, { FadeInDown } from "react-native-reanimated";

export default function BookingDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [booking, setBooking] = useState(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const res = await API.get(`/bookings/${id}`);
      setBooking(res.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "#2ecc71";
      case "pending":
        return "#f39c12";
      case "cancelled":
        return "#e74c3c";
      default:
        return "#999";
    }
  };

  return (
    <View style={styles.container}>
      {/* ================= HEADER ================= */}
      <LinearGradient colors={["#4facfe", "#00f2fe"]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.title}>Booking Details</Text>

          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      {/* ================= CONTENT ================= */}
      <Animated.View entering={FadeInDown.delay(100)}>
        <BlurView intensity={70} tint="light" style={styles.glassCard}>
          {/* CUSTOMER */}
          <Section label="Customer">
            <Text style={styles.value}>{booking?.customer?.name || "N/A"}</Text>
          </Section>

          <Section label="Email">
            <Text style={styles.value}>
              {booking?.customer?.email || "N/A"}
            </Text>
          </Section>

          {/* SERVICE */}
          <Section label="Service">
            <Text style={styles.value}>{booking?.service?.name}</Text>
          </Section>

          <Section label="Price">
            <Text style={styles.value}>${booking?.service?.price}</Text>
          </Section>

          {/* DATE & TIME */}
          <Section label="Date">
            <Text style={styles.value}>{booking?.booking_date}</Text>
          </Section>

          <Section label="Time">
            <Text style={styles.value}>{booking?.booking_time}</Text>
          </Section>

          {/* STATUS BADGE */}
          <Section label="Status">
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(booking?.status) },
              ]}
            >
              <Text style={styles.statusText}>{booking?.status}</Text>
            </View>
          </Section>
        </BlurView>
      </Animated.View>
    </View>
  );
}

/* ================= REUSABLE SECTION ================= */

const Section = ({ label, children }) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={styles.label}>{label}</Text>
    {children}
  </View>
);

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF5FF",
  },

  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  glassCard: {
    margin: 16,
    padding: 16,
    borderRadius: 20,
    overflow: "hidden",
  },

  label: {
    fontSize: 12,
    color: "#888",
    fontWeight: "bold",
  },

  value: {
    fontSize: 15,
    marginTop: 4,
    color: "#333",
  },

  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginTop: 5,
  },

  statusText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
    textTransform: "capitalize",
  },
});
