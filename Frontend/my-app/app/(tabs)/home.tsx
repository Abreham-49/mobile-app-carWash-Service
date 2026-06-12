// app/(tabs)/home.tsx

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  StatusBar,
  ScrollView,
} from "react-native";
import { useEffect, useState, useMemo } from "react";
import Animated, {
  FadeInDown,
  useSharedValue,
  withTiming,
  useAnimatedStyle,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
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

/* ── CONSTANTS ──────────────────────────────────── */
const IMAGES = [
  require("../../assets/myimage/car.jpg"),
  require("../../assets/myimage/car2.jpeg"),
  require("../../assets/myimage/car3.jpg"),
  require("../../assets/myimage/car4.jpg"),
];

const CATEGORIES = ["All", "Wash", "Detail", "Repair", "Tires"];

const SERVICE_ICONS: React.ComponentProps<typeof Ionicons>["name"][] = [
  "car-sport",
  "sparkles",
  "construct",
  "settings",
  "shield-checkmark",
];

/* ──────────────────────────────────────────────────
   HERO BANNER
──────────────────────────────────────────────────── */
function HeroBanner() {
  const [index, setIndex] = useState(0);

  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const interval = setInterval(() => {
      opacity.value = withTiming(0.7, { duration: 400 });
      scale.value = withTiming(1.05, { duration: 400 });

      timeout = setTimeout(() => {
        setIndex((prev) => (prev + 1) % IMAGES.length);

        scale.value = 1;

        opacity.value = withTiming(1, { duration: 600 });
        scale.value = withTiming(1.02, { duration: 600 });
      }, 400);
    }, 4000);

    return () => {
      clearInterval(interval);

      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, []);

  return (
    <View style={banner.wrapper}>
      <View style={banner.box}>
        <Animated.Image
          source={IMAGES[index]}
          style={[banner.image, animatedStyle]}
          resizeMode="cover"
        />

        <LinearGradient
          colors={["transparent", "rgba(13,27,42,0.82)", "#0D1B2A"]}
          style={banner.gradient}
          pointerEvents="none"
        />

        <View style={banner.textLayer} pointerEvents="none">
          <View style={banner.badgeRow}>
            <View style={banner.badge}>
              <Text style={banner.badgeText}>⭐ Top Rated</Text>
            </View>
          </View>

          <Text style={banner.title}>Premium Car Care</Text>

          <Text style={banner.sub}>Fast · Clean · Professional</Text>

          <View style={banner.statsRow}>
            {[
              ["500+", "Clients"],
              ["4.9", "Rating"],
              ["3yr", "Experience"],
            ].map(([val, lbl]) => (
              <View key={lbl} style={banner.statItem}>
                <Text style={banner.statVal}>{val}</Text>
                <Text style={banner.statLbl}>{lbl}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={banner.dots}>
        {IMAGES.map((_, i) => (
          <View key={i} style={[banner.dot, i === index && banner.dotActive]} />
        ))}
      </View>
    </View>
  );
}

/* ── SCREEN ─────────────────────────────────────── */
export default function Home() {
  const router = useRouter();
  const { C, t } = useApp();

  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const res = await API.get("/services");

      if (res?.data?.data) {
        setServices(res.data.data as Service[]);
      } else {
        setServices([]);
      }
    } catch (e) {
      console.log("SERVICE ERROR:", e);
      setServices([]);
    }
  };

  /* ── FILTER SERVICES ───────────────────────── */
  const filtered = useMemo<Service[]>(() => {
    return services.filter((s) => {
      const serviceName = String(s?.name || "").toLowerCase();
      const searchText = String(search || "").toLowerCase();

      const matchesSearch = serviceName.includes(searchText);

      if (activeCategory === "All") {
        return matchesSearch;
      }

      return (
        matchesSearch && serviceName.includes(activeCategory.toLowerCase())
      );
    });
  }, [search, services, activeCategory]);

  const renderService = ({ item, index }: { item: Service; index: number }) => {
    const iconName = SERVICE_ICONS[index % SERVICE_ICONS.length];

    return (
      <Animated.View entering={FadeInDown.delay(index * 90).springify()}>
        <TouchableOpacity
          style={[
            styles.serviceCard,
            {
              backgroundColor: C.card,
              borderColor: C.border,
            },
          ]}
          onPress={() =>
            router.push({
              pathname: "/booking",
              params: { serviceId: item.id },
            })
          }
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={["#C9A84C", "#E8C96B"]}
            style={styles.accentBar}
          />

          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: C.iconBg,
                borderColor: "rgba(201,168,76,0.2)",
              },
            ]}
          >
            <Ionicons name={iconName} size={22} color="#C9A84C" />
          </View>

          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: C.text }]}>
              {item.name}
            </Text>

            <Text style={[styles.cardDesc, { color: C.sub }]} numberOfLines={1}>
              {item.description}
            </Text>

            <View style={styles.cardFooter}>
              <View style={styles.pricePill}>
                <Text style={styles.priceText}>${item.price}</Text>
              </View>

              <TouchableOpacity
                style={styles.bookBtn}
                onPress={() =>
                  router.push({
                    pathname: "/booking",
                    params: { serviceId: item.id },
                  })
                }
              >
                <Text style={styles.bookBtnText}>{t.bookNow}</Text>

                <Ionicons name="arrow-forward" size={13} color="#0D1B2A" />
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  /* ── MEMOIZED HEADER ───────────────────────── */
  const listHeader = useMemo(
    () => (
      <>
        <HeroBanner />

        {/* SEARCH */}
        <View
          style={[
            styles.searchWrapper,
            {
              backgroundColor: C.input,
              borderColor: C.inputBorder,
            },
          ]}
        >
          <Ionicons name="search" size={18} color="#C9A84C" />

          <TextInput
            style={[styles.searchInput, { color: C.text }]}
            placeholder={t.search}
            placeholderTextColor={C.placeholder}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            autoCapitalize="none"
          />

          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={18} color={C.sub} />
            </TouchableOpacity>
          )}
        </View>

        {/* CATEGORIES */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.catScroll}
          contentContainerStyle={styles.catContent}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.catBtn,
                {
                  backgroundColor: C.card,
                  borderColor: C.border,
                },
                activeCategory === cat && styles.catBtnActive,
              ]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text
                style={[
                  styles.catText,
                  { color: C.sub },
                  activeCategory === cat && styles.catTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* SECTION HEADER */}
        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>
            Our Services
          </Text>

          <Text style={[styles.sectionCount, { color: C.sub }]}>
            {filtered.length} available
          </Text>
        </View>
      </>
    ),
    [search, activeCategory, filtered.length, C, t],
  );

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="light-content" />

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id.toString()}
        renderItem={renderService}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={listHeader}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

/* ── BANNER STYLES ─────────────────────────────── */
const banner = StyleSheet.create({
  wrapper: {
    marginBottom: 4,
  },

  box: {
    height: 280,
    overflow: "hidden",
  },

  image: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
  },

  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "75%",
  },

  textLayer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 24,
  },

  badgeRow: {
    flexDirection: "row",
    marginBottom: 10,
  },

  badge: {
    backgroundColor: "rgba(201,168,76,0.2)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.5)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  badgeText: {
    color: "#C9A84C",
    fontSize: 11,
    fontWeight: "600",
  },

  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  sub: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 13,
    marginTop: 4,
    letterSpacing: 1,
  },

  statsRow: {
    flexDirection: "row",
    marginTop: 16,
    gap: 20,
  },

  statItem: {
    alignItems: "center",
  },

  statVal: {
    color: "#C9A84C",
    fontSize: 16,
    fontWeight: "800",
  },

  statLbl: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 10,
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 12,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.2)",
  },

  dotActive: {
    backgroundColor: "#C9A84C",
    width: 18,
  },
});

/* ── SCREEN STYLES ─────────────────────────────── */
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  listContent: {
    paddingBottom: 32,
  },

  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 14,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
  },

  catScroll: {
    marginTop: 16,
  },

  catContent: {
    paddingLeft: 16,
    paddingRight: 8,
    gap: 8,
  },

  catBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },

  catBtnActive: {
    backgroundColor: "rgba(201,168,76,0.15)",
    borderColor: "#C9A84C",
  },

  catText: {
    fontSize: 13,
    fontWeight: "600",
  },

  catTextActive: {
    color: "#C9A84C",
  },

  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 4,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  sectionCount: {
    fontSize: 12,
  },

  serviceCard: {
    flexDirection: "row",
    borderWidth: 1,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 16,
    overflow: "hidden",
    alignItems: "center",
  },

  accentBar: {
    width: 4,
    alignSelf: "stretch",
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 14,
    marginVertical: 16,
  },

  cardContent: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },

  cardTitle: {
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.2,
  },

  cardDesc: {
    fontSize: 12,
    marginTop: 3,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },

  pricePill: {
    backgroundColor: "rgba(201,168,76,0.12)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.3)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },

  priceText: {
    color: "#C9A84C",
    fontWeight: "700",
    fontSize: 13,
  },

  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#C9A84C",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    gap: 4,
  },

  bookBtnText: {
    color: "#0D1B2A",
    fontWeight: "700",
    fontSize: 12,
  },
});
