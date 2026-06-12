// app/(tabs)/_layout.tsx
import { Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useApp } from "../../src/context/AppContext";

export default function TabsLayout() {
  const router = useRouter();
  const { C, t, user } = useApp();

  const HeaderRight = () => (
    <View style={styles.rightContainer}>
      <TouchableOpacity
        style={styles.iconBtn}
        onPress={() => router.push("/_bookings")}
      >
        <View
          style={[
            styles.iconWrapper,
            { backgroundColor: C.iconBg, borderColor: "rgba(201,168,76,0.25)" },
          ]}
        >
          <Ionicons name="calendar-outline" size={20} color="#C9A84C" />
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.avatar,
          { backgroundColor: C.iconBg, borderColor: "rgba(201,168,76,0.4)" },
        ]}
        onPress={() => router.push("/profile")}
      >
        <Ionicons name="person" size={17} color="#C9A84C" />
      </TouchableOpacity>
    </View>
  );

  const HeaderTitle = () => (
    <TouchableOpacity
      onPress={() => router.push("/home")}
      style={styles.titleContainer}
    >
      <Text style={styles.brandName}>AutoLux</Text>
      <Text style={styles.greeting}>
        {t.welcome}, {user?.name || t.guest} 👋
      </Text>
    </TouchableOpacity>
  );

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerBackVisible: false,
        headerLeft: () => null,
        headerStyle: { backgroundColor: "#0D1B2A" },
        headerTitle: () => <HeaderTitle />,
        headerRight: () => <HeaderRight />,
        contentStyle: { backgroundColor: C.bg },
      }}
    >
      <Stack.Screen name="home" />
      <Stack.Screen name="bookings" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  titleContainer: { flexDirection: "column", justifyContent: "center" },
  brandName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#C9A84C",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  greeting: { fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 1 },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
    gap: 10,
  },
  iconBtn: { padding: 4 },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
