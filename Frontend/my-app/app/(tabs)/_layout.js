import { Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useEffect, useState } from "react";
import API from "../../src/api/client";
import { getToken } from "../../src/services/authStorage";

export default function Layout() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await getToken();

      const res = await API.get("/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUser(res.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  /* RIGHT SIDE ICONS */
  const HeaderRight = () => (
    <View style={styles.rightContainer}>
      {/* BOOKINGS */}
      <TouchableOpacity
        style={styles.iconBtn}
        onPress={() => router.push("/_bookings")}
      >
        <Ionicons name="calendar-outline" size={22} color="#fff" />
      </TouchableOpacity>

      {/* PROFILE */}
      <TouchableOpacity
        style={styles.avatar}
        onPress={() => router.push("/profile")}
      >
        <Ionicons name="person" size={18} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  /* TITLE (CLICKABLE → HOME) */
  const HeaderTitle = () => (
    <TouchableOpacity onPress={() => router.push("/home")}>
      <Text style={styles.greeting}>Hi, {user?.user?.name || "Guest"} 👋</Text>
    </TouchableOpacity>
  );

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,

        /* 🔥 REMOVE BACK BUTTON COMPLETELY */
        headerBackVisible: false,
        headerLeft: () => null,

        /* HEADER STYLE */
        headerStyle: {
          backgroundColor: "#3977d3",
        },

        headerTitle: () => <HeaderTitle />,
        headerRight: () => <HeaderRight />,
      }}
    >
      <Stack.Screen name="home" />
      <Stack.Screen name="bookings" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  greeting: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },

  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 10,
  },

  iconBtn: {
    marginRight: 12,
    padding: 6,
  },

  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
});
