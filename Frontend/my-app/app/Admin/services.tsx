// app/Admin/services.tsx

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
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
interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
}

interface ServiceForm {
  name: string;
  description: string;
  price: string;
}

/* ── SCREEN ─────────────────────────────────────── */
export default function AdminServices() {
  const router = useRouter();
  const { C, t } = useApp();

  const [services, setServices] = useState<Service[]>([]);

  const [modalVisible, setModalVisible] = useState(false);

  const [editingService, setEditingService] = useState<Service | null>(null);

  const [form, setForm] = useState<ServiceForm>({
    name: "",
    description: "",
    price: "",
  });

  /* DELETE MODAL */
  const [deleteVisible, setDeleteVisible] = useState(false);

  const [selectedDeleteId, setSelectedDeleteId] = useState<number | null>(null);

  /* SUCCESS */
  const [successVisible, setSuccessVisible] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const res = await API.get("/services");

      setServices(res.data.data as Service[]);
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

  const handleSave = async () => {
    if (!form.name || !form.price) {
      return;
    }

    try {
      if (editingService) {
        await API.put(`/services/${editingService.id}`, form);

        showSuccess("Service updated successfully");
      } else {
        await API.post("/services", form);

        showSuccess("Service added successfully");
      }

      setModalVisible(false);

      setEditingService(null);

      setForm({
        name: "",
        description: "",
        price: "",
      });

      loadServices();
    } catch (e) {
      console.log(e);
    }
  };

  const handleDelete = (id: number) => {
    setSelectedDeleteId(id);

    setDeleteVisible(true);
  };

  const confirmDelete = async () => {
    try {
      if (!selectedDeleteId) return;

      await API.delete(`/services/${selectedDeleteId}`);

      setDeleteVisible(false);

      loadServices();

      showSuccess("Service deleted successfully");
    } catch (e) {
      console.log(e);
    }
  };

  const openEdit = (item: Service) => {
    setEditingService(item);

    setForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
    });

    setModalVisible(true);
  };

  const openCreate = () => {
    setEditingService(null);

    setForm({
      name: "",
      description: "",
      price: "",
    });

    setModalVisible(true);
  };

  const renderItem = ({ item, index }: ListRenderItemInfo<Service>) => (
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
        {/* Accent */}
        <LinearGradient
          colors={["#C9A84C", "#E8C96B"]}
          style={styles.cardBar}
        />

        {/* Icon */}
        <View
          style={[
            styles.serviceIconBox,
            {
              backgroundColor: C.iconBg,
              borderColor: "rgba(201,168,76,0.2)",
            },
          ]}
        >
          <Ionicons name="construct-outline" size={22} color="#C9A84C" />
        </View>

        {/* INFO */}
        <View style={styles.cardInfo}>
          <Text style={[styles.serviceName, { color: C.text }]}>
            {item.name}
          </Text>

          {item.description ? (
            <Text
              style={[styles.serviceDesc, { color: C.sub }]}
              numberOfLines={1}
            >
              {item.description}
            </Text>
          ) : null}

          <View style={styles.pricePill}>
            <Text style={styles.priceText}>${item.price}</Text>
          </View>
        </View>

        {/* ACTIONS */}
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[
              styles.editBtn,
              {
                backgroundColor: C.iconBg,
                borderColor: "rgba(201,168,76,0.25)",
              },
            ]}
            onPress={() => openEdit(item)}
          >
            <Ionicons name="create-outline" size={18} color="#C9A84C" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.deleteBtn,
              {
                backgroundColor: "rgba(232,93,93,0.1)",
                borderColor: "rgba(232,93,93,0.25)",
              },
            ]}
            onPress={() => handleDelete(item.id)}
          >
            <Ionicons name="trash-outline" size={18} color="#E85D5D" />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      {/* HEADER */}
      <LinearGradient colors={["#0D1B2A", "#1A3150"]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color="#C9A84C" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.eyebrow}>{t.manage}</Text>

          <Text style={styles.headerTitle}>{t.services}</Text>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{services.length}</Text>
        </View>
      </LinearGradient>

      {/* LIST */}
      <FlatList
        data={services}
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
              <Ionicons name="construct-outline" size={32} color="#C9A84C" />
            </View>

            <Text style={[styles.emptyTitle, { color: C.text }]}>
              {t.noServicesYet}
            </Text>

            <Text style={[styles.emptySubtext, { color: C.sub }]}>
              {t.tapToAdd}
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={openCreate}
        activeOpacity={0.85}
      >
        <LinearGradient colors={["#C9A84C", "#E8C96B"]} style={styles.fabInner}>
          <Ionicons name="add" size={26} color="#0D1B2A" />
        </LinearGradient>
      </TouchableOpacity>

      {/* FORM MODAL */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <Animated.View
            entering={FadeIn}
            style={[
              styles.modalSheet,
              {
                backgroundColor: C.cardSolid,
                borderColor: C.border,
              },
            ]}
          >
            <View
              style={[
                styles.modalHandle,
                {
                  backgroundColor: C.border,
                },
              ]}
            />

            <Text style={[styles.modalTitle, { color: C.text }]}>
              {editingService ? t.editService : t.newService}
            </Text>

            <Text style={[styles.modalSubtitle, { color: C.sub }]}>
              {editingService ? t.updateDetails : t.fillDetails}
            </Text>

            {/* NAME */}
            <Text style={[styles.inputLabel, { color: C.sub }]}>
              {t.serviceName}
            </Text>

            <TextInput
              placeholder="e.g. Deep Clean"
              placeholderTextColor={C.placeholder}
              value={form.name}
              onChangeText={(v) =>
                setForm({
                  ...form,
                  name: v,
                })
              }
              style={[
                styles.input,
                {
                  backgroundColor: C.input,
                  borderColor: C.inputBorder,
                  color: C.text,
                },
              ]}
            />

            {/* DESCRIPTION */}
            <Text style={[styles.inputLabel, { color: C.sub }]}>
              {t.description}
            </Text>

            <TextInput
              placeholder="Brief description..."
              placeholderTextColor={C.placeholder}
              value={form.description}
              onChangeText={(v) =>
                setForm({
                  ...form,
                  description: v,
                })
              }
              style={[
                styles.input,
                styles.inputMulti,
                {
                  backgroundColor: C.input,
                  borderColor: C.inputBorder,
                  color: C.text,
                },
              ]}
              multiline
              numberOfLines={3}
            />

            {/* PRICE */}
            <Text style={[styles.inputLabel, { color: C.sub }]}>
              {t.price} *
            </Text>

            <View style={styles.priceInputRow}>
              <Text style={styles.currencySign}>$</Text>

              <TextInput
                placeholder="0.00"
                placeholderTextColor={C.placeholder}
                keyboardType="numeric"
                value={form.price}
                onChangeText={(v) =>
                  setForm({
                    ...form,
                    price: v,
                  })
                }
                style={[
                  styles.input,
                  styles.priceInput,
                  {
                    backgroundColor: C.input,
                    borderColor: C.inputBorder,
                    color: C.text,
                  },
                ]}
              />
            </View>

            {/* SAVE */}
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={["#C9A84C", "#E8C96B"]}
                style={styles.saveBtnInner}
              >
                <Text style={styles.saveBtnText}>
                  {editingService ? t.saveChanges : t.addService}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.cancelBtn}
            >
              <Text style={[styles.cancelText, { color: C.sub }]}>
                {t.cancel}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>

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
              {t.deleteService}
            </Text>

            <Text style={[styles.alertMessage, { color: C.sub }]}>
              {t.deleteServiceConfirm}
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

      {/* SUCCESS */}
      <Modal visible={successVisible} transparent animationType="fade">
        <View style={styles.successOverlay}>
          <Animated.View
            entering={FadeInDown.springify()}
            style={[
              styles.successCard,
              {
                backgroundColor: C.cardSolid,
                borderColor: C.border,
              },
            ]}
          >
            <View style={styles.successIconBox}>
              <Ionicons name="checkmark-circle" size={30} color="#3DBE78" />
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

  listContent: {
    padding: 16,
  },

  card: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 10,
    overflow: "hidden",
    alignItems: "center",
  },

  cardBar: {
    width: 4,
    alignSelf: "stretch",
  },

  serviceIconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
    marginVertical: 14,
  },

  cardInfo: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },

  serviceName: {
    fontWeight: "700",
    fontSize: 15,
  },

  serviceDesc: {
    fontSize: 12,
    marginTop: 2,
  },

  pricePill: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(201,168,76,0.12)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.3)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 6,
  },

  priceText: {
    color: "#C9A84C",
    fontWeight: "800",
    fontSize: 13,
  },

  cardActions: {
    gap: 8,
    paddingRight: 12,
  },

  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    shadowColor: "#C9A84C",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },

  fabInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyBox: {
    alignItems: "center",
    marginTop: 80,
    gap: 10,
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
    fontSize: 16,
    fontWeight: "700",
  },

  emptySubtext: {
    fontSize: 13,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    padding: 24,
    paddingBottom: 40,
  },

  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
  },

  modalSubtitle: {
    fontSize: 13,
    marginTop: 4,
    marginBottom: 20,
  },

  inputLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 6,
    marginTop: 12,
  },

  input: {
    borderRadius: 14,
    padding: 14,
    fontSize: 14,
    borderWidth: 1,
  },

  inputMulti: {
    height: 80,
    textAlignVertical: "top",
  },

  priceInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  currencySign: {
    fontSize: 20,
    fontWeight: "800",
    color: "#C9A84C",
  },

  priceInput: {
    flex: 1,
  },

  saveBtn: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 24,
  },

  saveBtnInner: {
    paddingVertical: 16,
    alignItems: "center",
  },

  saveBtnText: {
    color: "#0D1B2A",
    fontWeight: "800",
    fontSize: 16,
  },

  cancelBtn: {
    alignItems: "center",
    marginTop: 14,
  },

  cancelText: {
    fontWeight: "600",
    fontSize: 14,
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
