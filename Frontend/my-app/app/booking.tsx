import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import API from "../src/api/client";
import { getToken } from "../src/services/authStorage";
import { useApp } from "../src/context/AppContext";

/* ───────────────── TYPES ───────────────── */

interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
}

/* ───────────────── SCREEN ───────────────── */

export default function Booking() {
  const { serviceId } = useLocalSearchParams();
  const router = useRouter();

  const { C, t } = useApp();

  /* FIXED TYPE */
  const [service, setService] = useState<Service | null>(null);

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadService();
    setDefaultDateTime();
  }, []);

  const setDefaultDateTime = () => {
    const now = new Date();

    setDate(now.toISOString().split("T")[0]);

    const h = String(now.getHours()).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");

    setTime(`${h}:${m}`);
  };

  const loadService = async () => {
    try {
      const res = await API.get(`/services/${serviceId}`);

      if (res?.data?.data) {
        setService(res.data.data);
      }
    } catch (e) {
      console.log(e);
    }
  };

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
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      router.push("/_bookings");
    } catch (e: any) {
      console.log(e?.response?.data || e);

      Alert.alert(t.error, t.bookingFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: C.bg,
        },
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 140,
        }}
      >
        {/* HEADER */}
        <LinearGradient
          colors={[C.headerBg, "#1A3150"]}
          style={styles.heroSection}
        >
          <Animated.View
            entering={FadeInDown.delay(50)}
            style={styles.headerRow}
          >
            <TouchableOpacity
              style={[
                styles.backBtn,
                {
                  backgroundColor: "rgba(255,255,255,0.08)",
                  borderColor: "rgba(255,255,255,0.12)",
                },
              ]}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.heroTitle}>{t.bookService}</Text>

            <View style={{ width: 40 }} />
          </Animated.View>

          {/* SERVICE CARD */}
          {service && (
            <Animated.View
              entering={FadeInDown.delay(150)}
              style={styles.serviceCard}
            >
              <View style={styles.serviceIconBox}>
                <Ionicons name="car-sport-outline" size={24} color={C.gold} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.serviceName}>{service.name}</Text>

                <Text style={styles.serviceDesc} numberOfLines={1}>
                  {service.description}
                </Text>
              </View>

              <View
                style={[
                  styles.pricePill,
                  {
                    borderColor: "rgba(201,168,76,0.3)",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.priceText,
                    {
                      color: C.gold,
                    },
                  ]}
                >
                  ${service.price}
                </Text>
              </View>
            </Animated.View>
          )}
        </LinearGradient>

        {/* BODY */}
        <View style={styles.body}>
          {/* DATE */}
          <Animated.View entering={FadeInDown.delay(200)}>
            <Text
              style={[
                styles.fieldLabel,
                {
                  color: C.sub,
                },
              ]}
            >
              📅 {t.selectDate}
            </Text>

            <View
              style={[
                styles.inputRow,
                {
                  backgroundColor: C.input,
                  borderColor: C.inputBorder,
                },
              ]}
            >
              <Ionicons name="calendar-outline" size={18} color={C.gold} />

              <TextInput
                value={date}
                onChangeText={setDate}
                style={[
                  styles.input,
                  {
                    color: C.text,
                  },
                ]}
                placeholder="2026-05-13"
                placeholderTextColor={C.placeholder}
              />
            </View>
          </Animated.View>

          {/* TIME */}
          <Animated.View entering={FadeInDown.delay(280)}>
            <Text
              style={[
                styles.fieldLabel,
                {
                  color: C.sub,
                },
              ]}
            >
              ⏰ {t.selectTime}
            </Text>

            <View
              style={[
                styles.inputRow,
                {
                  backgroundColor: C.input,
                  borderColor: C.inputBorder,
                },
              ]}
            >
              <Ionicons name="time-outline" size={18} color={C.gold} />

              <TextInput
                value={time}
                onChangeText={setTime}
                placeholder="14:30"
                placeholderTextColor={C.placeholder}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: C.text,
                  },
                ]}
              />
            </View>
          </Animated.View>

          {/* SUMMARY */}
          <Animated.View
            entering={FadeInDown.delay(360)}
            style={[
              styles.summary,
              {
                backgroundColor: C.cardSolid,
                borderColor: C.border,
              },
            ]}
          >
            <View style={styles.summaryHeader}>
              <Ionicons name="receipt-outline" size={16} color={C.gold} />

              <Text
                style={[
                  styles.summaryTitle,
                  {
                    color: C.text,
                  },
                ]}
              >
                {t.bookingSummary}
              </Text>
            </View>

            <View
              style={[
                styles.summaryDivider,
                {
                  backgroundColor: C.divider,
                },
              ]}
            />

            {[
              {
                label: t.service,
                value: service?.name,
              },
              {
                label: t.date,
                value: date,
              },
              {
                label: t.time,
                value: time,
              },
            ].map((row) => (
              <View key={row.label} style={styles.summaryRow}>
                <Text
                  style={[
                    styles.summaryLabel,
                    {
                      color: C.sub,
                    },
                  ]}
                >
                  {row.label}
                </Text>

                <Text
                  style={[
                    styles.summaryValue,
                    {
                      color: C.text,
                    },
                  ]}
                >
                  {row.value || "—"}
                </Text>
              </View>
            ))}

            <View
              style={[
                styles.summaryDivider,
                {
                  backgroundColor: C.divider,
                },
              ]}
            />

            <View style={styles.summaryRow}>
              <Text
                style={[
                  styles.summaryLabel,
                  {
                    color: C.sub,
                  },
                ]}
              >
                {t.price}
              </Text>

              <Text
                style={[
                  styles.summaryPrice,
                  {
                    color: C.gold,
                  },
                ]}
              >
                ${service?.price || 0}
              </Text>
            </View>
          </Animated.View>
        </View>
      </ScrollView>

      {/* BOTTOM BUTTON */}
      <Animated.View
        entering={FadeInDown.delay(400)}
        style={[
          styles.bottomBar,
          {
            backgroundColor: C.bg,
            borderColor: C.border,
          },
        ]}
      >
        <View style={styles.totalRow}>
          <Text
            style={[
              styles.totalLabel,
              {
                color: C.sub,
              },
            ]}
          >
            {t.price}
          </Text>

          <Text
            style={[
              styles.totalAmount,
              {
                color: C.gold,
              },
            ]}
          >
            ${service?.price || 0}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleBooking}
          disabled={loading}
          style={styles.btnWrapper}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[C.gold, "#E8C96B"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.btn}
          >
            <Ionicons
              name={loading ? "hourglass-outline" : "checkmark-circle-outline"}
              size={20}
              color="#0D1B2A"
            />

            <Text style={styles.btnText}>
              {loading ? t.processing : t.confirmBooking}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

/* ───────────────── STYLES ───────────────── */

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },

  heroSection: {
    paddingTop: 56,
    paddingBottom: 28,
    paddingHorizontal: 16,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  heroTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },

  serviceIconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: "rgba(201,168,76,0.12)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },

  serviceName: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },

  serviceDesc: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 12,
    marginTop: 3,
  },

  pricePill: {
    backgroundColor: "rgba(201,168,76,0.15)",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },

  priceText: {
    fontWeight: "800",
    fontSize: 14,
  },

  body: {
    padding: 16,
  },

  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 8,
    marginTop: 16,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },

  input: {
    flex: 1,
    fontSize: 14,
  },

  summary: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
  },

  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },

  summaryTitle: {
    fontWeight: "700",
    fontSize: 14,
  },

  summaryDivider: {
    height: 1,
    marginVertical: 10,
  },

  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },

  summaryLabel: {
    fontSize: 13,
  },

  summaryValue: {
    fontSize: 13,
    fontWeight: "600",
  },

  summaryPrice: {
    fontSize: 16,
    fontWeight: "800",
  },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 28,
    borderTopWidth: 1,
    gap: 12,
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    fontSize: 13,
  },

  totalAmount: {
    fontSize: 22,
    fontWeight: "800",
  },

  btnWrapper: {
    borderRadius: 14,
    overflow: "hidden",
  },

  btn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
  },

  btnText: {
    color: "#0D1B2A",
    fontWeight: "800",
    fontSize: 15,
  },
});
