// app/Admin/customers.tsx

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  ListRenderItemInfo,
} from "react-native";

import { useEffect, useState } from "react";

import { Ionicons } from "@expo/vector-icons";

import { LinearGradient } from "expo-linear-gradient";

import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";

import { useRouter } from "expo-router";

import API from "../../src/api/client";

import { useApp } from "../../src/context/AppContext";

/* ── TYPES ──────────────────────────────────────── */
interface Customer {
  id: number;
  name: string;
  email: string;
  phone?: string;
}

/* ── SCREEN ─────────────────────────────────────── */
export default function AdminCustomers() {
  const router = useRouter();

  const { C, t } = useApp();

  const [customers, setCustomers] = useState<Customer[]>([]);

  /* DELETE MODAL */
  const [deleteVisible, setDeleteVisible] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );

  /* SUCCESS */
  const [successVisible, setSuccessVisible] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const res = await API.get("/customers");

      setCustomers(res.data.data as Customer[]);
    } catch (e) {
      console.log(e);
    }
  };

  const showSuccess = (message: string) => {
    setSuccessMessage(message);

    setSuccessVisible(true);

    setTimeout(() => {
      setSuccessVisible(false);
    }, 2200);
  };

  const handleDelete = (id: number, name: string) => {
    setSelectedCustomer({
      id,
      name,
      email: "",
    });

    setDeleteVisible(true);
  };

  const confirmDelete = async () => {
    try {
      if (!selectedCustomer) return;

      await API.delete(`/customers/${selectedCustomer.id}`);

      setDeleteVisible(false);

      loadCustomers();

      showSuccess("Customer deleted successfully");
    } catch (e) {
      console.log(e);
    }
  };

  /* AVATAR COLORS */
  const getAvatarColor = (name: string): [string, string] => {
    const palettes: [string, string][] = [
      ["#C9A84C", "#E8C96B"],
      ["#3DBE78", "#5DE898"],
      ["#5B9CF6", "#7BB8FF"],
      ["#E8A838", "#FFD06B"],
      ["#E85D8A", "#FF8AB4"],
    ];

    const index = name.charCodeAt(0) % palettes.length;

    return palettes[index];
  };

  const renderItem = ({ item, index }: ListRenderItemInfo<Customer>) => {
    const avatarColors = getAvatarColor(item.name);

    return (
      <Animated.View entering={FadeInDown.delay(index * 70).springify()}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: C.card,
              borderColor: C.border,
            },
          ]}
        >
          {/* AVATAR */}
          <LinearGradient colors={avatarColors} style={styles.avatar}>
            <Text style={styles.avatarText}>
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>

          {/* INFO */}
          <View style={styles.customerInfo}>
            <Text style={[styles.customerName, { color: C.text }]}>
              {item.name}
            </Text>

            <Text style={[styles.customerEmail, { color: C.sub }]}>
              {item.email}
            </Text>

            {item.phone ? (
              <View style={styles.phoneRow}>
                <Ionicons name="call-outline" size={11} color={C.sub} />

                <Text style={[styles.customerPhone, { color: C.sub }]}>
                  {item.phone}
                </Text>
              </View>
            ) : null}
          </View>

          {/* DELETE */}
          <TouchableOpacity
            style={[
              styles.deleteBtn,
              {
                backgroundColor: "rgba(232,93,93,0.1)",
                borderColor: "rgba(232,93,93,0.25)",
              },
            ]}
            onPress={() => handleDelete(item.id, item.name)}
            activeOpacity={0.75}
          >
            <Ionicons name="trash-outline" size={17} color="#E85D5D" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      {/* HEADER */}
      <LinearGradient colors={["#0D1B2A", "#1A3150"]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color="#C9A84C" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.eyebrow}>{t.manage}</Text>

          <Text style={styles.headerTitle}>{t.customers}</Text>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{customers.length}</Text>
        </View>
      </LinearGradient>

      {/* LIST */}
      <FlatList
        data={customers}
        keyExtractor={(i) => i.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View
              style={[
                styles.emptyIcon,
                {
                  backgroundColor: C.iconBg,
                  borderColor: "rgba(201,168,76,0.2)",
                },
              ]}
            >
              <Ionicons name="people-outline" size={32} color="#C9A84C" />
            </View>

            <Text style={[styles.emptyTitle, { color: C.text }]}>
              {t.noCustomersFound}
            </Text>
          </View>
        }
      />

      {/* DELETE MODAL */}
      <Modal visible={deleteVisible} transparent animationType="fade">
        <View style={styles.alertOverlay}>
          <Animated.View
            entering={FadeInDown.springify()}
            style={[
              styles.alertModal,
              {
                backgroundColor: C.cardSolid,
                borderColor: C.border,
              },
            ]}
          >
            <View style={styles.alertIconBox}>
              <Ionicons name="trash-outline" size={28} color="#E85D5D" />
            </View>

            <Text style={[styles.alertTitle, { color: C.text }]}>
              {t.deleteCustomer}
            </Text>

            <Text style={[styles.alertMessage, { color: C.sub }]}>
              {selectedCustomer?.name} — {t.deleteCustomerConfirm}
            </Text>

            <View style={styles.alertActions}>
              <TouchableOpacity
                style={[
                  styles.cancelAlertBtn,
                  {
                    backgroundColor: C.input,
                    borderColor: C.border,
                  },
                ]}
                onPress={() => setDeleteVisible(false)}
              >
                <Text style={[styles.cancelAlertText, { color: C.text }]}>
                  {t.cancel}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteAlertBtn}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteAlertText}>{t.delete}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* SUCCESS MESSAGE */}
      <Modal visible={successVisible} transparent animationType="fade">
        <View style={styles.successOverlay}>
          <Animated.View
            entering={FadeIn.springify()}
            style={[
              styles.successCard,
              {
                backgroundColor: C.cardSolid,
                borderColor: C.border,
              },
            ]}
          >
            <View style={styles.successIconBox}>
              <Ionicons name="checkmark-circle" size={28} color="#3DBE78" />
            </View>

            <Text style={[styles.successText, { color: C.text }]}>
              {successMessage}
            </Text>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  /* HEADER */
  header: {
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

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

  headerCenter: {
    flex: 1,
  },

  eyebrow: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2.5,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    marginTop: 2,
  },

  countBadge: {
    backgroundColor: "rgba(201,168,76,0.15)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.3)",
  },

  countText: {
    color: "#C9A84C",
    fontWeight: "700",
    fontSize: 13,
  },

  /* LIST */
  listContent: {
    padding: 16,
  },

  card: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    alignItems: "center",
    gap: 12,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#0D1B2A",
    fontWeight: "800",
    fontSize: 18,
  },

  customerInfo: {
    flex: 1,
  },

  customerName: {
    fontWeight: "700",
    fontSize: 15,
  },

  customerEmail: {
    fontSize: 12,
    marginTop: 2,
  },

  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },

  customerPhone: {
    fontSize: 12,
  },

  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  /* EMPTY */
  emptyBox: {
    alignItems: "center",
    marginTop: 80,
    gap: 12,
  },

  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
  },

  /* ALERT */
  alertOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 24,
  },

  alertModal: {
    width: "100%",
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
  },

  alertIconBox: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "rgba(232,93,93,0.12)",
    borderWidth: 1,
    borderColor: "rgba(232,93,93,0.25)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  alertTitle: {
    fontSize: 22,
    fontWeight: "800",
  },

  alertMessage: {
    textAlign: "center",
    marginTop: 10,
    fontSize: 14,
    lineHeight: 22,
  },

  alertActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 26,
    width: "100%",
  },

  cancelAlertBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },

  cancelAlertText: {
    fontWeight: "700",
    fontSize: 14,
  },

  deleteAlertBtn: {
    flex: 1,
    backgroundColor: "#E85D5D",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },

  deleteAlertText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },

  /* SUCCESS */
  successOverlay: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 80,
  },

  successCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 18,
    minWidth: "78%",
  },

  successIconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(61,190,120,0.12)",
    justifyContent: "center",
    alignItems: "center",
  },

  successText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
  },
});
