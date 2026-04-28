import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import API from "../../src/api/client";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useRouter } from "expo-router";

export default function AdminServices() {
  const router = useRouter();

  const [services, setServices] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
  });

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    const res = await API.get("/services");
    setServices(res.data.data);
  };

  /* ================= CREATE / UPDATE ================= */
  const handleSave = async () => {
    try {
      if (!form.name || !form.price) {
        return Alert.alert("Error", "Name and price required");
      }

      if (editingService) {
        await API.put(`/services/${editingService.id}`, form);
      } else {
        await API.post("/services", form);
      }

      setModalVisible(false);
      setEditingService(null);
      setForm({ name: "", description: "", price: "" });

      loadServices();
    } catch (e) {
      console.log(e);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = (id) => {
    Alert.alert("Delete", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await API.delete(`/services/${id}`);
          loadServices();
        },
      },
    ]);
  };

  /* ================= EDIT ================= */
  const openEdit = (item) => {
    setEditingService(item);
    setForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
    });
    setModalVisible(true);
  };

  /* ================= UI ================= */
  const renderItem = ({ item, index }) => (
    <Animated.View entering={FadeInDown.delay(index * 80)}>
      <View style={styles.card}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.desc}>{item.description}</Text>
          <Text style={styles.price}>${item.price}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity onPress={() => openEdit(item)}>
            <Ionicons name="create-outline" size={22} color="#0B5ED7" />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => handleDelete(item.id)}>
            <Ionicons name="trash-outline" size={22} color="red" />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      {/* ================= HEADER WITH BACK ================= */}
      <LinearGradient colors={["#4facfe", "#00f2fe"]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.headerText}>Manage Services</Text>

          {/* Spacer to balance layout */}
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      {/* ================= LIST ================= */}
      <FlatList
        data={services}
        keyExtractor={(i) => i.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
      />

      {/* ================= ADD BUTTON ================= */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setEditingService(null);
          setForm({ name: "", description: "", price: "" });
          setModalVisible(true);
        }}
      >
        <Ionicons name="add" size={26} color="#fff" />
      </TouchableOpacity>

      {/* ================= MODAL ================= */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingService ? "Edit Service" : "Add Service"}
            </Text>

            <TextInput
              placeholder="Service Name"
              value={form.name}
              onChangeText={(t) => setForm({ ...form, name: t })}
              style={styles.input}
            />

            <TextInput
              placeholder="Description"
              value={form.description}
              onChangeText={(t) => setForm({ ...form, description: t })}
              style={styles.input}
            />

            <TextInput
              placeholder="Price"
              keyboardType="numeric"
              value={form.price}
              onChangeText={(t) => setForm({ ...form, price: t })}
              style={styles.input}
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={{ color: "#fff", fontWeight: "bold" }}>Save</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={{ textAlign: "center", marginTop: 10 }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
  },

  title: {
    fontWeight: "bold",
    fontSize: 15,
  },

  desc: {
    fontSize: 12,
    color: "#777",
    marginTop: 2,
  },

  price: {
    marginTop: 6,
    color: "#0B5ED7",
    fontWeight: "bold",
  },

  actions: {
    flexDirection: "row",
    gap: 12,
  },

  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    backgroundColor: "#0B5ED7",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },

  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },

  modalCard: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 16,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },

  input: {
    backgroundColor: "#F4F8FB",
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },

  saveBtn: {
    backgroundColor: "#0B5ED7",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 15,
  },
});
