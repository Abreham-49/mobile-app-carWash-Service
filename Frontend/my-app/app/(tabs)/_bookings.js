import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState } from "react";
import API from "../../src/api/client";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

export default function BookingList() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const res = await API.get("/bookings");
      setBookings(res.data.data);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  /* ================= STATUS STYLE ================= */
  const getStatus = (status) => {
    switch (status) {
      case "pending":
        return { bg: "#FFF4E5", color: "#FF9500" };
      case "completed":
        return { bg: "#E9FBEA", color: "#28C76F" };
      default:
        return { bg: "#FDEAEA", color: "#EA5455" };
    }
  };

  /* ================= CARD ================= */
  const renderItem = ({ item }) => {
    const status = getStatus(item.status);

    return (
      <View style={styles.card}>
        {/* HEADER */}
        <View style={styles.row}>
          <View style={styles.iconBox}>
            <Ionicons name="car-outline" size={22} color="#0B5ED7" />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{item.service?.name}</Text>
            <Text style={styles.sub}>Booking #{item.id}</Text>
          </View>

          <View style={[styles.status, { backgroundColor: status.bg }]}>
            <Text style={{ color: status.color, fontWeight: "bold" }}>
              {item.status}
            </Text>
          </View>
        </View>

        {/* DETAILS (FIXED INSIDE CARD) */}
        <View style={styles.detailsBox}>
          <View style={styles.detailItem}>
            <Ionicons name="calendar-outline" size={16} color="#555" />
            <Text style={styles.infoText}>{item.booking_date}</Text>
          </View>

          <View style={styles.detailItem}>
            <Ionicons name="time-outline" size={16} color="#555" />
            <Text style={styles.infoText}>{item.booking_time}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <LinearGradient colors={["#0B5ED7", "#4facfe"]} style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <Text style={styles.headerSub}>
          Manage your service bookings easily
        </Text>
      </LinearGradient>

      {/* BODY */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#0B5ED7"
          style={{ marginTop: 20 }}
        />
      ) : bookings.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="calendar-outline" size={60} color="#ccc" />
          <Text style={{ marginTop: 10 }}>No bookings yet</Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(i) => i.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16 }}
        />
      )}
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F8FB",
  },

  /* HEADER */
  header: {
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  headerTitle: {
    fontSize: 22,
    color: "#fff",
    fontWeight: "bold",
  },

  headerSub: {
    color: "#EAF2FF",
    marginTop: 4,
  },

  /* CARD */
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    elevation: 3,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#EAF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  title: {
    fontSize: 16,
    fontWeight: "bold",
  },

  sub: {
    fontSize: 12,
    color: "#777",
  },

  status: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  /* DETAILS FIX */
  detailsBox: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    flexDirection: "row",
    justifyContent: "space-between",
  },

  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },

  infoText: {
    color: "#555",
    fontSize: 13,
    flexShrink: 1,
  },

  /* EMPTY */
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
