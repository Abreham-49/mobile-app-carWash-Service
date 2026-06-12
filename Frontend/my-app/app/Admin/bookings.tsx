// app/Admin/bookings.tsx

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ListRenderItemInfo,
  Modal,
  Pressable,
} from "react-native";

import { useEffect, useState } from "react";

import { Ionicons } from "@expo/vector-icons";

import { LinearGradient } from "expo-linear-gradient";

import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";

import { useRouter } from "expo-router";

import API from "../../src/api/client";

import { useApp } from "../../src/context/AppContext";

/* ── TYPES ──────────────────────────────────────── */
type BookingStatus = "pending" | "in_progress" | "completed" | "cancelled";

interface Booking {
  id: number;

  status: BookingStatus;

  booking_date: string;

  booking_time: string;

  customer?: {
    name?: string;
  };

  service?: {
    name?: string;
    price?: number;
  };
}

interface StatusCfg {
  color: string;

  bg: string;

  border: string;

  label: string;
}

interface ActionBtnProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];

  label: string;

  color: string;

  onPress: () => void;
}

/* ── HELPERS ─────────────────────────────────────── */
const STATUS_CONFIG: Record<string, StatusCfg> = {
  pending: {
    color: "#E8A838",
    bg: "rgba(232,168,56,0.12)",
    border: "rgba(232,168,56,0.3)",
    label: "PENDING",
  },

  in_progress: {
    color: "#5B9CF6",
    bg: "rgba(91,156,246,0.12)",
    border: "rgba(91,156,246,0.3)",
    label: "IN PROGRESS",
  },

  completed: {
    color: "#3DBE78",
    bg: "rgba(61,190,120,0.12)",
    border: "rgba(61,190,120,0.3)",
    label: "COMPLETED",
  },

  cancelled: {
    color: "#E85D5D",
    bg: "rgba(232,93,93,0.12)",
    border: "rgba(232,93,93,0.3)",
    label: "CANCELLED",
  },
};

const ALL_STATUSES: BookingStatus[] = [
  "pending",
  "in_progress",
  "completed",
  "cancelled",
];

const getStatus = (status: string): StatusCfg =>
  STATUS_CONFIG[status] ?? {
    color: "#888",

    bg: "rgba(136,136,136,0.1)",

    border: "rgba(136,136,136,0.2)",

    label: status.toUpperCase(),
  };

/* ── ACTION BUTTON ───────────────────────────────── */
const ActionBtn = ({ icon, label, color, onPress }: ActionBtnProps) => (
  <TouchableOpacity
    style={[
      styles.actionBtn,
      {
        backgroundColor: `${color}18`,
        borderColor: `${color}44`,
      },
    ]}
    onPress={onPress}
    activeOpacity={0.75}
  >
    <Ionicons name={icon} size={14} color={color} />

    <Text style={[styles.actionLabel, { color }]}>{label}</Text>
  </TouchableOpacity>
);

/* ── SCREEN ─────────────────────────────────────── */
export default function AdminBookings() {
  const router = useRouter();

  const { C, t } = useApp();

  const [bookings, setBookings] = useState<Booking[]>([]);

  /* STATUS MODAL */
  const [statusModal, setStatusModal] = useState<{
    id: number;

    current: BookingStatus;
  } | null>(null);

  /* DELETE MODAL */
  const [deleteVisible, setDeleteVisible] = useState(false);

  const [selectedBooking, setSelectedBooking] = useState<number | null>(null);

  /* SUCCESS */
  const [successVisible, setSuccessVisible] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const res = await API.get("/bookings");

      setBookings(res.data.data as Booking[]);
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

  const deleteBooking = (id: number) => {
    setSelectedBooking(id);

    setDeleteVisible(true);
  };

  const confirmDelete = async () => {
    try {
      if (!selectedBooking) return;

      await API.delete(`/bookings/${selectedBooking}`);

      setDeleteVisible(false);

      loadBookings();

      showSuccess("Booking deleted successfully");
    } catch (e) {
      console.log(e);
    }
  };

  const updateStatus = async (id: number, status: BookingStatus) => {
    try {
      await API.patch(`/bookings/${id}/status`, { status });

      loadBookings();

      showSuccess(`Booking marked as ${status.replace("_", " ")}`);
    } catch (e) {
      console.log(e);
    }
  };

  const renderItem = ({ item, index }: ListRenderItemInfo<Booking>) => {
    const cfg = getStatus(item.status);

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
          {/* COLOR BAR */}
          <View
            style={[
              styles.cardBar,
              {
                backgroundColor: cfg.color,
              },
            ]}
          />

          <View style={styles.cardBody}>
            {/* TOP */}
            <View style={styles.cardTop}>
              <View
                style={[
                  styles.statusPill,
                  {
                    backgroundColor: cfg.bg,

                    borderColor: cfg.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: cfg.color,
                    },
                  ]}
                />

                <Text
                  style={[
                    styles.statusLabel,
                    {
                      color: cfg.color,
                    },
                  ]}
                >
                  {cfg.label}
                </Text>
              </View>

              <Text style={[styles.bookingId, { color: C.sub }]}>
                #{item.id}
              </Text>
            </View>

            {/* META */}
            <View style={styles.cardMeta}>
              <View style={styles.metaItem}>
                <Ionicons name="person-outline" size={13} color={C.sub} />

                <Text style={[styles.metaText, { color: C.sub }]}>
                  {item.customer?.name ?? "—"}
                </Text>
              </View>

              <View style={styles.metaItem}>
                <Ionicons name="briefcase-outline" size={13} color={C.sub} />

                <Text style={[styles.metaText, { color: C.sub }]}>
                  {item.service?.name ?? "—"}
                </Text>
              </View>
            </View>

            <View style={styles.cardMeta}>
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={13} color={C.sub} />

                <Text style={[styles.metaText, { color: C.sub }]}>
                  {item.booking_date}
                </Text>
              </View>

              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={13} color={C.sub} />

                <Text style={[styles.metaText, { color: C.sub }]}>
                  {item.booking_time}
                </Text>
              </View>
            </View>

            {/* DIVIDER */}
            <View
              style={[
                styles.divider,
                {
                  backgroundColor: C.divider,
                },
              ]}
            />

            {/* ACTIONS */}
            <View style={styles.actions}>
              <ActionBtn
                icon="eye-outline"
                label={t.view}
                color="#5B9CF6"
                onPress={() =>
                  router.push({
                    pathname: "/Admin/booking-details",

                    params: {
                      id: item.id,
                    },
                  })
                }
              />

              <ActionBtn
                icon="swap-horizontal-outline"
                label="Status"
                color="#C9A84C"
                onPress={() =>
                  setStatusModal({
                    id: item.id,

                    current: item.status,
                  })
                }
              />

              <ActionBtn
                icon="trash-outline"
                label={t.delete}
                color="#E85D5D"
                onPress={() => deleteBooking(item.id)}
              />
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      {/* HEADER */}
      <LinearGradient colors={["#0D1B2A", "#1A3150"]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#C9A84C" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerEyebrow}>{t.manage}</Text>

          <Text style={styles.headerTitle}>{t.bookings}</Text>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{bookings.length}</Text>
        </View>
      </LinearGradient>

      {/* LIST */}
      <FlatList
        data={bookings}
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
              <Ionicons name="calendar-outline" size={32} color="#C9A84C" />
            </View>

            <Text style={[styles.emptyText, { color: C.text }]}>
              {t.noBookingsYet}
            </Text>
          </View>
        }
      />

      {/* STATUS MODAL */}
      <Modal
        visible={!!statusModal}
        transparent
        animationType="fade"
        onRequestClose={() => setStatusModal(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setStatusModal(null)}
        >
          <Pressable onPress={(e) => e.stopPropagation()}>
            <View
              style={[
                styles.modalBox,
                {
                  backgroundColor: C.card,

                  borderColor: C.border,
                },
              ]}
            >
              {/* HEADER */}
              <View style={styles.modalHeader}>
                <View>
                  <Text
                    style={[
                      styles.modalTitle,
                      {
                        color: C.text,
                      },
                    ]}
                  >
                    Change Status
                  </Text>

                  {statusModal && (
                    <Text
                      style={[
                        styles.modalSub,
                        {
                          color: C.sub,
                        },
                      ]}
                    >
                      Booking #{statusModal.id}
                    </Text>
                  )}
                </View>

                <TouchableOpacity
                  style={[
                    styles.modalCloseBtn,
                    {
                      backgroundColor: C.iconBg,

                      borderColor: C.border,
                    },
                  ]}
                  onPress={() => setStatusModal(null)}
                >
                  <Ionicons name="close" size={16} color={C.sub} />
                </TouchableOpacity>
              </View>

              <View
                style={[
                  styles.modalDivider,
                  {
                    backgroundColor: C.divider,
                  },
                ]}
              />

              {/* OPTIONS */}
              <View style={styles.modalOptions}>
                {ALL_STATUSES.map((s) => {
                  const cfg = getStatus(s);

                  const isActive = s === statusModal?.current;

                  return (
                    <TouchableOpacity
                      key={s}
                      activeOpacity={0.75}
                      style={[
                        styles.statusOption,
                        {
                          backgroundColor: isActive ? cfg.bg : "transparent",

                          borderColor: isActive ? cfg.border : C.border,
                        },
                      ]}
                      onPress={async () => {
                        if (statusModal && s !== statusModal.current) {
                          await updateStatus(statusModal.id, s);
                        }

                        setStatusModal(null);
                      }}
                    >
                      <View
                        style={[
                          styles.statusOptionDot,
                          {
                            backgroundColor: cfg.color,
                          },
                        ]}
                      />

                      <Text
                        style={[
                          styles.statusOptionLabel,
                          {
                            color: isActive ? cfg.color : C.text,
                          },
                        ]}
                      >
                        {cfg.label}
                      </Text>

                      {isActive && (
                        <Ionicons
                          name="checkmark-circle"
                          size={18}
                          color={cfg.color}
                          style={styles.statusOptionCheck}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* CANCEL */}
              <TouchableOpacity
                style={[
                  styles.modalCancel,
                  {
                    borderColor: C.border,
                  },
                ]}
                onPress={() => setStatusModal(null)}
              >
                <Text
                  style={[
                    styles.modalCancelText,
                    {
                      color: C.sub,
                    },
                  ]}
                >
                  {t.cancel}
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* DELETE MODAL */}
      <Modal visible={deleteVisible} transparent animationType="fade">
        <View style={styles.alertOverlay}>
          <Animated.View
            entering={FadeIn.springify()}
            style={[
              styles.alertModal,
              {
                backgroundColor: C.card,

                borderColor: C.border,
              },
            ]}
          >
            <View style={styles.alertIcon}>
              <Ionicons name="trash-outline" size={28} color="#E85D5D" />
            </View>

            <Text style={[styles.alertTitle, { color: C.text }]}>
              {t.deleteBooking}
            </Text>

            <Text style={[styles.alertMessage, { color: C.sub }]}>
              {t.deleteBookingConfirm}
            </Text>

            <View style={styles.alertActions}>
              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  {
                    backgroundColor: C.input,

                    borderColor: C.border,
                  },
                ]}
                onPress={() => setDeleteVisible(false)}
              >
                <Text
                  style={[
                    styles.cancelBtnText,
                    {
                      color: C.text,
                    },
                  ]}
                >
                  {t.cancel}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteBtnText}>{t.delete}</Text>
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
                backgroundColor: C.card,

                borderColor: C.border,
              },
            ]}
          >
            <View style={styles.successIcon}>
              <Ionicons name="checkmark-circle" size={26} color="#3DBE78" />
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

  headerEyebrow: {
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
    marginBottom: 12,
    overflow: "hidden",
  },

  cardBar: {
    width: 4,
    alignSelf: "stretch",
  },

  cardBody: {
    flex: 1,
    padding: 14,
  },

  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  statusLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  bookingId: {
    fontSize: 12,
    fontWeight: "600",
  },

  cardMeta: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 8,
  },

  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  metaText: {
    fontSize: 12,
    fontWeight: "500",
  },

  divider: {
    height: 1,
    marginVertical: 10,
  },

  actions: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },

  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },

  actionLabel: {
    fontSize: 12,
    fontWeight: "700",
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

  emptyText: {
    fontSize: 15,
    fontWeight: "700",
  },

  /* STATUS MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  modalBox: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },

  modalTitle: {
    fontSize: 17,
    fontWeight: "800",
  },

  modalSub: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2,
  },

  modalCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  modalDivider: {
    height: 1,
    marginBottom: 14,
  },

  modalOptions: {
    gap: 8,
    marginBottom: 14,
  },

  statusOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },

  statusOptionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  statusOptionLabel: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    flex: 1,
  },

  statusOptionCheck: {
    marginLeft: "auto",
  },

  modalCancel: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },

  modalCancelText: {
    fontSize: 14,
    fontWeight: "600",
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

  alertIcon: {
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

  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },

  cancelBtnText: {
    fontWeight: "700",
    fontSize: 14,
  },

  deleteBtn: {
    flex: 1,
    backgroundColor: "#E85D5D",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },

  deleteBtnText: {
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

  successIcon: {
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
