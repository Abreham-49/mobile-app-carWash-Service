import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";

import API from "../src/api/client";
import { getToken } from "../src/services/authStorage";

export default function Booking() {
  const { serviceId } = useLocalSearchParams();
  const router = useRouter();

  const [service, setService] = useState<any>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadService();
    setDefaultDateTime(); // ✅ AUTO FILL
  }, []);

  /* ================= AUTO DATE & TIME ================= */
const setDefaultDateTime = () => {
  const now = new Date();

  const formattedDate = now.toISOString().split("T")[0];

  // ✅ FIX: 24-hour format (H:i)
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  const formattedTime = `${hours}:${minutes}`;

  setDate(formattedDate);
  setTime(formattedTime);
};

  /* ================= LOAD SERVICE ================= */
  const loadService = async () => {
    try {
      const res = await API.get(`/services/${serviceId}`);
      setService(res.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  /* ================= BOOKING ================= */
  const handleBooking = async () => {
    try {
      setLoading(true);
      const token = await getToken();

      await API.post(
        "/bookings",
        {
          service_id: serviceId,
          booking_date: date, 
          booking_time: time, 
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      router.push("/_bookings");
    } catch (e) {
       console.log(e.response?.data || e);
       alert("Booking failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={["#EAF2FF", "#F8FAFF"]} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 🔙 HEADER WITH BACK BUTTON */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={22} color="#111" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Book Service</Text>

          <View style={{ width: 40 }} />
        </View>

        {/* SERVICE CARD */}
        <Animated.View entering={FadeInDown.delay(100)}>
          <BlurView intensity={60} tint="light" style={styles.card}>
            <View style={styles.icon}>
              <Ionicons name="car-outline" size={24} color="#0B5ED7" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{service?.name}</Text>
              <Text style={styles.desc}>{service?.description}</Text>
              <Text style={styles.price}>${service?.price}</Text>
            </View>
          </BlurView>
        </Animated.View>

        {/* DATE */}
        <Animated.View entering={FadeInDown.delay(200)}>
          <Text style={styles.label}>📅 Date</Text>

          <View style={styles.inputBox}>
            <Ionicons name="calendar-outline" size={20} color="#777" />
            <TextInput
              value={date}
              onChangeText={setDate}
              style={styles.input}
            />
          </View>
        </Animated.View>

        {/* TIME */}
        <Animated.View entering={FadeInDown.delay(300)}>
          <Text style={styles.label}>⏰ Time</Text>

          <View style={styles.inputBox}>
            <Ionicons name="time-outline" size={20} color="#777" />
            <TextInput
              value={time}
              onChangeText={setTime}
              placeholder="14:30 (24h format)"
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        </Animated.View>

        {/* SUMMARY */}
        <Animated.View entering={FadeInDown.delay(400)} style={styles.summary}>
          <Text style={styles.summaryTitle}>Booking Summary</Text>

          <View style={styles.row}>
            <Text style={styles.sub}>Service</Text>
            <Text style={styles.value}>{service?.name}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.sub}>Date</Text>
            <Text style={styles.value}>{date}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.sub}>Time</Text>
            <Text style={styles.value}>{time}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.sub}>Price</Text>
            <Text style={styles.price}>${service?.price}</Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* BUTTON */}
      <View style={styles.bottom}>
        <TouchableOpacity style={styles.button} onPress={handleBooking}>
          <Text style={styles.buttonText}>
            {loading ? "Processing..." : "Confirm Booking"}
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { flex: 1 },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 50,
    paddingHorizontal: 16,
  },

  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },

  card: {
    flexDirection: "row",
    padding: 16,
    margin: 16,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.4)",
  },

  icon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#EAF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  title: { fontWeight: "bold", fontSize: 16 },
  desc: { fontSize: 12, color: "#666", marginTop: 2 },
  price: { marginTop: 6, color: "#0B5ED7", fontWeight: "bold" },

  label: {
    marginLeft: 16,
    marginTop: 10,
    fontWeight: "600",
  },

  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 6,
    padding: 14,
    borderRadius: 12,
    elevation: 2,
  },

  input: {
    marginLeft: 10,
    flex: 1,
  },

  summary: {
    backgroundColor: "#fff",
    margin: 16,
    padding: 16,
    borderRadius: 16,
  },

  summaryTitle: {
    fontWeight: "bold",
    marginBottom: 10,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },

  sub: { color: "#777" },
  value: { fontWeight: "600" },

  bottom: {
    padding: 16,
    backgroundColor: "#fff",
  },

  button: {
    backgroundColor: "#0B5ED7",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
