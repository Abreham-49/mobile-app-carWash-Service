import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import API from "../../src/api/client";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useRouter } from "expo-router";

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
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
    }
  };

  const deleteBooking = (id) => {
    Alert.alert("Delete Booking", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await API.delete(`/bookings/${id}`);
          loadBookings();
        },
      },
    ]);
  };

  const updateStatus = async (id, status) => {
    try {
      await API.patch(`/bookings/${id}/status`, { status });
      loadBookings();
    } catch (e) {
      console.log(e);
    }
  };

  const getColor = (status) => {
    if (status === "pending") return "#FFA500";
    if (status === "in_progress") return "#0B5ED7";
    if (status === "completed") return "#2ecc71";
    return "#999";
  };

  const renderItem = ({ item, index }) => (
    <Animated.View entering={FadeInDown.delay(index * 80)}>
      <View style={styles.card}>
        {/* STATUS */}
        <View style={styles.topRow}>
          <Text style={[styles.status, { color: getColor(item.status) }]}>
            {item.status.toUpperCase()}
          </Text>

          <Text style={styles.id}>#{item.id}</Text>
        </View>

        {/* DATE / TIME */}
        <Text style={styles.dateTime}>
          📅 {item.booking_date} ⏰ {item.booking_time}
        </Text>

        {/* ACTIONS */}
        <View style={styles.actions}>
          {/* 👁 VIEW */}
          <TouchableOpacity
            style={styles.viewBtn}
            onPress={() =>
              router.push({
                pathname: "/Admin/booking-details",
                params: { id: item.id },
              })
            }
          >
            <Ionicons name="eye-outline" size={16} color="#fff" />
            <Text style={styles.btnText}>View</Text>
          </TouchableOpacity>

          {/* 🚀 START BUTTON */}
          {item.status === "pending" && (
            <TouchableOpacity
              style={styles.startBtn}
              onPress={() => updateStatus(item.id, "in_progress")}
            >
              <Ionicons name="play-outline" size={16} color="#fff" />
              <Text style={styles.btnText}>Start</Text>
            </TouchableOpacity>
          )}

          {/* 🟢 COMPLETE */}
          {item.status === "in_progress" && (
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => updateStatus(item.id, "completed")}
            >
              <Ionicons name="checkmark-done-outline" size={16} color="#fff" />
              <Text style={styles.btnText}>Done</Text>
            </TouchableOpacity>
          )}

          {/* 🗑 DELETE */}
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => deleteBooking(item.id)}
          >
            <Ionicons name="trash-outline" size={16} color="#fff" />
            <Text style={styles.btnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      {/* 🔥 HEADER */}
      <LinearGradient colors={["#4facfe", "#00f2fe"]} style={styles.header}>
        {/* BACK BUTTON */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={26} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.title}>Bookings</Text>
        <Text style={styles.subtitle}>Manage customer orders in real-time</Text>
      </LinearGradient>

      {/* LIST */}
      <FlatList
        data={bookings}
        keyExtractor={(i) => i.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
      />
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F8FB",
  },

  header: {
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  backBtn: {
    position: "absolute",
    left: 10,
    top: 50,
    padding: 5,
  },

  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 30,
  },

  subtitle: {
    color: "#EAF2FF",
    fontSize: 12,
    marginLeft: 30,
    marginTop: 4,
  },

  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  status: {
    fontWeight: "bold",
    fontSize: 13,
  },

  id: {
    fontSize: 12,
    color: "#999",
  },

  dateTime: {
    marginTop: 10,
    fontSize: 13,
    color: "#444",
  },

  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
    flexWrap: "wrap",
    gap: 8,
  },

  viewBtn: {
    flexDirection: "row",
    backgroundColor: "#6c5ce7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: "center",
    gap: 5,
  },

  startBtn: {
    flexDirection: "row",
    backgroundColor: "#0B5ED7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: "center",
    gap: 5,
  },

  doneBtn: {
    flexDirection: "row",
    backgroundColor: "#2ecc71",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: "center",
    gap: 5,
  },

  deleteBtn: {
    flexDirection: "row",
    backgroundColor: "#ff4757",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: "center",
    gap: 5,
  },

  btnText: {
    color: "#fff",
    fontSize: 12,
  },
});
