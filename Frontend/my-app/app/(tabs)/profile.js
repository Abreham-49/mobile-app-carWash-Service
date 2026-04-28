import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { useEffect, useState } from "react";
import { removeToken, getToken } from "../../src/services/authStorage";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import API from "../../src/api/client";

/* ================= COLOR GENERATOR ================= */
const generateColor = (str = "default") => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  const color1 = `hsl(${hash % 360}, 80%, 55%)`;
  const color2 = `hsl(${(hash + 60) % 360}, 80%, 55%)`;

  return [color1, color2];
};

export default function Profile() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    bookings: 0,
    active: 0,
    rating: 4.8,
    notifications: 0,
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const token = await getToken();

      const [me, bookings] = await Promise.all([
        API.get("/me", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        API.get("/bookings"),
      ]);

      setUser(me.data.data);

      const allBookings = bookings.data.data || [];

      setStats({
        bookings: allBookings.length,
        active: allBookings.filter((b) => b.status === "pending").length,
        rating: 4.8,
        notifications: 0,
      });
    } catch (e) {
      console.log(e);
    }
  };

  const logout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await removeToken();
          router.replace("/");
        },
      },
    ]);
  };

  /* ================= USER COLOR ================= */
  const profileColors = generateColor(
    user?.user?.email || user?.user?.id || "user",
  );

  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <LinearGradient colors={profileColors} style={styles.header}>
        {/* AVATAR */}
        <View style={styles.avatarRing}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.user?.name?.charAt(0)}
            </Text>
          </View>
        </View>

        <Text style={styles.name}>{user?.user?.name}</Text>

        <Text style={styles.email}>
          {user?.user?.email}
        </Text>
      </LinearGradient>

      {/* STATS */}
      <Animated.View entering={FadeInDown.delay(100)} style={styles.stats}>
        <Stat label="Bookings" value={stats.bookings} />
        <Stat label="Active" value={stats.active} />
        <Stat label="Rating" value={`${stats.rating}⭐`} />
      </Animated.View>

      {/* MENU */}
      <Animated.View entering={FadeInDown.delay(200)}>
        <MenuItem icon="person-outline" title="Edit Profile" />
        <MenuItem icon="card-outline" title="Payment Methods" />
        <MenuItem icon="help-circle-outline" title="Help & Support" />
      </Animated.View>

      {/* LOGOUT */}
      <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ================= COMPONENTS ================= */

const Stat = ({ label, value }) => (
  <View style={styles.statBox}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const MenuItem = ({ icon, title, onPress }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <Ionicons name={icon} size={22} color="#0B5ED7" />
    <Text style={styles.menuText}>{title}</Text>
    <Ionicons name="chevron-forward" size={18} color="#999" />
  </TouchableOpacity>
);

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F8FB",
  },

  header: {
    padding: 25,
    paddingTop: 70,
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  avatarRing: {
    padding: 3,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.3)",
    marginBottom: 10,
  },

  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    fontSize: 24,
    color: "#fff",
    fontWeight: "bold",
  },

  name: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },

  email: {
    color: "#EAF2FF",
    marginTop: 4,
  },

  stats: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
    paddingHorizontal: 10,
  },

  statBox: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 6,
    elevation: 2,
  },

  statValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0B5ED7",
  },

  statLabel: {
    fontSize: 12,
    color: "#777",
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    elevation: 2,
  },

  menuText: {
    marginLeft: 10,
    fontSize: 14,
    flex: 1,
  },

  logoutBtn: {
    margin: 20,
    backgroundColor: "#FF4D4D",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
  },

  logoutText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
