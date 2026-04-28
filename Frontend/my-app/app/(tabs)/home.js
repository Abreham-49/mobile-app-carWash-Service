import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { useEffect, useState, useMemo } from "react";
import Animated, {
  FadeInUp,
  useSharedValue,
  withTiming,
  useAnimatedStyle,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import API from "../../src/api/client";
import { getToken } from "../../src/services/authStorage";
import { useRouter } from "expo-router";


const images = [
  require("../../assets/myimage/car.jpg"),
  require("../../assets/myimage/car2.jpeg"),
  require("../../assets/myimage/car3.jpg"),
  require("../../assets/myimage/car4.jpg"),
];

export default function Home() {
  const [services, setServices] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [search, setSearch] = useState("");

  const router = useRouter();
  const opacity = useSharedValue(1);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const servicesRes = await API.get("/services");
      setServices(servicesRes.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  /* IMAGE SLIDER */
  useEffect(() => {
    const interval = setInterval(() => {
      opacity.value = withTiming(0, { duration: 300 });

      setTimeout(() => {
        setCurrentIndex((p) => (p + 1) % images.length);
        opacity.value = withTiming(1, { duration: 300 });
      }, 300);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const animatedImageStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  /* SEARCH FILTER */
  const filtered = useMemo(() => {
    return services.filter((s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [search, services]);

  /* SERVICE CARD */
  const renderService = ({ item, index }) => {
    const colors = [
      ["#4facfe", "#00f2fe"],
      ["#43e97b", "#38f9d7"],
      ["#fa709a", "#fee140"],
      ["#a18cd1", "#fbc2eb"],
    ];

    return (
      <Animated.View entering={FadeInUp.delay(index * 80)}>
        <View style={styles.serviceCard}>
          <LinearGradient
            colors={colors[index % colors.length]}
            style={styles.icon}
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.desc}>{item.description}</Text>

            <View style={styles.row}>
              <Text style={styles.price}>${item.price}</Text>

              <TouchableOpacity
                style={styles.btn}
                onPress={() =>
                  router.push({
                    pathname: "/booking",
                    params: { serviceId: item.id },
                  })
                }
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>Book</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <LinearGradient colors={["#EAF2FF", "#F8FAFF"]} style={styles.container}>
      {/* HERO IMAGE SLIDER */}
      <View style={styles.banner}>
        <Animated.Image
          source={images[currentIndex]}
          style={[styles.image, animatedImageStyle]}
          resizeMode="cover"
        />

        <View style={styles.overlay}>
          <Text style={styles.bannerTitle}>Premium Car Care</Text>
          <Text style={styles.bannerSub}>
            Fast • Clean • Professional Service
          </Text>
        </View>
      </View>

      {/* SEARCH */}
      <View style={styles.search}>
        <Ionicons name="search" size={20} color="#888" />
        <TextInput
          style={{ marginLeft: 8, flex: 1 }}
          placeholder="Search services..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* SERVICES */}
      <Text style={styles.section}>Our Services</Text>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id.toString()}
        renderItem={renderService}
      />
    </LinearGradient>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },

  banner: {
    height: 200,
    borderRadius: 18,
    overflow: "hidden",
    
  },

  image: { width: "100%", height: "100%" },

  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  bannerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },

  bannerSub: {
    color: "#eee",
    marginTop: 4,
  },

  search: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    elevation: 3,
  },

  section: {
    marginTop: 18,
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },

  serviceCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 16,
    marginTop: 12,
    borderRadius: 18,
    elevation: 4,
  },

  icon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    marginRight: 12,
  },

  title: { fontWeight: "bold", fontSize: 15 },
  desc: { fontSize: 12, color: "#777" },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  price: {
    color: "#0B5ED7",
    fontWeight: "bold",
  },

  btn: {
    backgroundColor: "#0B5ED7",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
});
