// app/(tabs)/profile.tsx
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Modal,
  TextInput,
  ActivityIndicator,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useState, useEffect } from "react";
import { removeToken } from "../../src/services/authStorage";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import API from "../../src/api/client";
import { useApp } from "../../src/context/AppContext";
import { ColorPalette } from "../../src/context/ThemeContext";

/* ── TYPES ──────────────────────────────────────── */
interface BookingItem {
  id: number;
  status: string;
}

interface Stats {
  bookings: number;
  active: number;
  rating: number;
}

type ModalType = "editProfile" | "logout" | "help" | "about" | null;

/* ── HELPERS ─────────────────────────────────────── */
const SectionLabel = ({ label, color }: { label: string; color: string }) => (
  <Text style={[styles.sectionLabel, { color }]}>{label.toUpperCase()}</Text>
);

interface MenuItemProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  onPress?: () => void;
  C: ColorPalette;
  rightEl?: React.ReactNode;
  showChevron?: boolean;
}

const MenuItem = ({
  icon,
  title,
  onPress,
  C,
  rightEl,
  showChevron = true,
}: MenuItemProps) => (
  <TouchableOpacity
    style={[
      styles.menuItem,
      { backgroundColor: C.card, borderColor: C.border },
    ]}
    onPress={onPress}
    activeOpacity={0.75}
  >
    <View style={styles.menuLeft}>
      <View style={[styles.menuIcon, { backgroundColor: C.iconBg }]}>
        <Ionicons name={icon} size={18} color="#C9A84C" />
      </View>
      <Text style={[styles.menuText, { color: C.text }]}>{title}</Text>
    </View>
    {rightEl ??
      (showChevron && (
        <Ionicons name="chevron-forward" size={16} color={C.sub} />
      ))}
  </TouchableOpacity>
);

/* ── SCREEN ─────────────────────────────────────── */
export default function Profile() {
  const router = useRouter();
  const {
    darkMode,
    toggleDarkMode,
    C,
    lang,
    toggleLang,
    t,
    user,
    clearUser,
    refreshUser,
  } = useApp();

  const [stats, setStats] = useState<Stats>({
    bookings: 0,
    active: 0,
    rating: 4.8,
  });
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  // Edit profile state
  const [editName, setEditName] = useState(user?.name ?? "");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  // Keep editName in sync when user loads
  useEffect(() => {
    setEditName(user?.name ?? "");
  }, [user?.name]);

  const loadStats = async () => {
    try {
      const res = await API.get("/bookings");
      const all: BookingItem[] = res.data.data || [];
      setStats({
        bookings: all.length,
        active: all.filter((b) => b.status === "pending").length,
        rating: 4.8,
      });
    } catch (e) {
      console.log(e);
    }
  };

  /* ── EDIT PROFILE SAVE ───────────────────────── */
  const handleSaveName = async () => {
    if (!editName.trim()) {
      setEditError("Name cannot be empty.");
      return;
    }
    setEditLoading(true);
    setEditError(null);
    try {
      // PUT /customers/:id  — update the authenticated user's name
      await API.put(`/customers/${user?.id}`, { name: editName.trim() }, {
        headers: { "Content-Type": "application/json" , Authorization: `Bearer ${user?.token}` },
      });
      await refreshUser(); // pull fresh user data into global context
      setActiveModal(null);
    } catch (e: any) {
      setEditError(e.response?.data?.message || "Update failed. Try again.");
    } finally {
      setEditLoading(false);
    }
  };

  /* ── LOGOUT ──────────────────────────────────── */
  const handleLogout = async () => {
    setActiveModal(null);
    await removeToken();
    clearUser();
    router.replace("/");
  };

  const initials = user?.name
    ?.split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <ScrollView style={[styles.container, { backgroundColor: C.bg }]}>
      {/* ── HERO ──────────────────────────────────── */}
      <LinearGradient colors={["#0D1B2A", "#1A3150"]} style={styles.hero}>
        <View style={styles.avatarRing}>
          <LinearGradient
            colors={["#C9A84C", "#E8C96B"]}
            style={styles.avatarGrad}
          >
            <Text style={styles.avatarText}>{initials || "?"}</Text>
          </LinearGradient>
        </View>
        <Text style={styles.heroName}>{user?.name || "—"}</Text>
        <Text style={styles.heroEmail}>{user?.email || "—"}</Text>
        <View style={styles.memberBadge}>
          <Ionicons name="star" size={11} color="#C9A84C" />
          <Text style={styles.memberText}>{t.member}</Text>
        </View>
      </LinearGradient>

      {/* ── STATS ─────────────────────────────────── */}
      <Animated.View entering={FadeInDown.delay(100)} style={styles.statsRow}>
        {[
          {
            label: t.bookings,
            value: stats.bookings,
            icon: "calendar" as const,
          },
          { label: t.active, value: stats.active, icon: "time" as const },
          {
            label: t.rating,
            value: `${stats.rating}⭐`,
            icon: "star" as const,
          },
        ].map((s) => (
          <View
            key={s.label}
            style={[
              styles.statCard,
              { backgroundColor: C.card, borderColor: C.border },
            ]}
          >
            <Ionicons
              name={s.icon}
              size={18}
              color="#C9A84C"
              style={{ marginBottom: 4 }}
            />
            <Text style={[styles.statVal, { color: C.text }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: C.sub }]}>{s.label}</Text>
          </View>
        ))}
      </Animated.View>

      {/* ── ACCOUNT ───────────────────────────────── */}
      <Animated.View entering={FadeInDown.delay(150)}>
        <SectionLabel label={t.account} color={C.sub} />
        <MenuItem
          icon="person-outline"
          title={t.editProfile}
          C={C}
          onPress={() => {
            setEditName(user?.name ?? "");
            setEditError(null);
            setActiveModal("editProfile");
          }}
        />
        <MenuItem icon="card-outline" title={t.paymentMethods} C={C} />
      </Animated.View>

      {/* ── PREFERENCES ───────────────────────────── */}
      <Animated.View entering={FadeInDown.delay(200)}>
        <SectionLabel label={t.preferences} color={C.sub} />

        {/* Dark Mode */}
        <MenuItem
          icon="moon-outline"
          title={t.darkMode}
          C={C}
          showChevron={false}
          rightEl={
            <Switch
              value={darkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: "#444", true: "rgba(201,168,76,0.45)" }}
              thumbColor={darkMode ? "#C9A84C" : "#888"}
            />
          }
        />

        {/* Notifications */}
        <MenuItem
          icon="notifications-outline"
          title={t.notifications}
          C={C}
          showChevron={false}
          rightEl={
            <Switch
              value={notifEnabled}
              onValueChange={setNotifEnabled}
              trackColor={{ false: "#444", true: "rgba(201,168,76,0.45)" }}
              thumbColor={notifEnabled ? "#C9A84C" : "#888"}
            />
          }
        />

        {/* Language */}
        <MenuItem
          icon="language-outline"
          title={t.language}
          C={C}
          showChevron={false}
          onPress={toggleLang}
          rightEl={
            <View style={styles.langPill}>
              <Text style={styles.langText}>
                {lang === "en" ? "EN 🇺🇸" : "አማ 🇪🇹"}
              </Text>
            </View>
          }
        />
      </Animated.View>

      {/* ── SUPPORT ───────────────────────────────── */}
      <Animated.View entering={FadeInDown.delay(250)}>
        <SectionLabel label={t.support} color={C.sub} />
        <MenuItem
          icon="help-circle-outline"
          title={t.helpSupport}
          C={C}
          onPress={() => setActiveModal("help")}
        />
        <MenuItem
          icon="information-circle-outline"
          title={t.about}
          C={C}
          onPress={() => setActiveModal("about")}
        />
      </Animated.View>

      {/* ── LOGOUT BUTTON ─────────────────────────── */}
      <Animated.View
        entering={FadeInDown.delay(300)}
        style={styles.logoutWrapper}
      >
        <TouchableOpacity
          onPress={() => setActiveModal("logout")}
          style={styles.logoutBtn}
        >
          <Ionicons name="log-out-outline" size={18} color="#fff" />
          <Text style={styles.logoutText}>{t.logout}</Text>
        </TouchableOpacity>
      </Animated.View>

      <View style={{ height: 40 }} />

      {/* ════════════════════════════════════════════
          MODALS
      ════════════════════════════════════════════ */}

      {/* ── EDIT PROFILE MODAL ─────────────────── */}
      <Modal
        visible={activeModal === "editProfile"}
        transparent
        animationType="slide"
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Animated.View
            entering={FadeIn}
            style={[
              styles.sheet,
              { backgroundColor: C.cardSolid, borderColor: C.border },
            ]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: C.border }]} />

            {/* Header */}
            <View style={styles.sheetHeader}>
              <View>
                <Text style={[styles.sheetTitle, { color: C.text }]}>
                  {t.editProfile}
                </Text>
                <Text style={[styles.sheetSub, { color: C.sub }]}>
                  Update your display name
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.sheetCloseBtn, { backgroundColor: C.iconBg }]}
                onPress={() => setActiveModal(null)}
              >
                <Ionicons name="close" size={18} color={C.sub} />
              </TouchableOpacity>
            </View>

            {/* Current avatar preview */}
            <View style={styles.editAvatarRow}>
              <LinearGradient
                colors={["#C9A84C", "#E8C96B"]}
                style={styles.editAvatar}
              >
                <Text style={styles.editAvatarText}>
                  {editName
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2) || "?"}
                </Text>
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={[styles.editAvatarLabel, { color: C.sub }]}>
                  DISPLAY NAME
                </Text>
                <Text style={[styles.editAvatarCurrent, { color: C.text }]}>
                  {editName || "—"}
                </Text>
              </View>
            </View>

            {/* Input */}
            <Text style={[styles.inputLabel, { color: C.sub }]}>Full Name</Text>
            <View
              style={[
                styles.inputRow,
                {
                  backgroundColor: C.input,
                  borderColor: editError ? "#E85D5D" : C.inputBorder,
                },
              ]}
            >
              <Ionicons name="person-outline" size={18} color="#C9A84C" />
              <TextInput
                value={editName}
                onChangeText={(v) => {
                  setEditName(v);
                  setEditError(null);
                }}
                placeholder="Enter your full name"
                placeholderTextColor={C.placeholder}
                style={[styles.input, { color: C.text }]}
                autoCapitalize="words"
              />
            </View>

            {/* Error */}
            {editError ? (
              <View style={styles.errorRow}>
                <Ionicons
                  name="alert-circle-outline"
                  size={14}
                  color="#E85D5D"
                />
                <Text style={styles.errorText}>{editError}</Text>
              </View>
            ) : null}

            {/* Save button */}
            <TouchableOpacity
              onPress={handleSaveName}
              disabled={editLoading}
              style={styles.saveBtnWrapper}
            >
              <LinearGradient
                colors={["#C9A84C", "#E8C96B"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.saveBtn}
              >
                {editLoading ? (
                  <ActivityIndicator color="#0D1B2A" size="small" />
                ) : (
                  <>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={18}
                      color="#0D1B2A"
                    />
                    <Text style={styles.saveBtnText}>{t.save}</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setActiveModal(null)}
              style={styles.cancelTouchable}
            >
              <Text style={[styles.cancelText, { color: C.sub }]}>
                {t.cancel}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── CUSTOM LOGOUT DIALOG ────────────────── */}
      <Modal
        visible={activeModal === "logout"}
        transparent
        animationType="fade"
      >
        <Pressable
          style={styles.dialogOverlay}
          onPress={() => setActiveModal(null)}
        >
          <Animated.View
            entering={FadeIn}
            style={[
              styles.dialog,
              { backgroundColor: C.cardSolid, borderColor: C.border },
            ]}
          >
            {/* Icon */}
            <View style={styles.dialogIconBox}>
              <LinearGradient
                colors={["#8B1A1A", "#C0392B"]}
                style={styles.dialogIconGrad}
              >
                <Ionicons name="log-out-outline" size={28} color="#fff" />
              </LinearGradient>
            </View>

            <Text style={[styles.dialogTitle, { color: C.text }]}>
              {t.logout}
            </Text>
            <Text style={[styles.dialogSub, { color: C.sub }]}>
              {t.logoutConfirm}
            </Text>

            <View
              style={[styles.dialogDivider, { backgroundColor: C.border }]}
            />

            <View style={styles.dialogActions}>
              {/* Cancel */}
              <TouchableOpacity
                style={[
                  styles.dialogCancelBtn,
                  { backgroundColor: C.input, borderColor: C.border },
                ]}
                onPress={() => setActiveModal(null)}
              >
                <Text style={[styles.dialogCancelText, { color: C.text }]}>
                  {t.cancel}
                </Text>
              </TouchableOpacity>

              {/* Logout */}
              <TouchableOpacity
                style={styles.dialogLogoutBtn}
                onPress={handleLogout}
              >
                <LinearGradient
                  colors={["#8B1A1A", "#C0392B"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.dialogLogoutGrad}
                >
                  <Ionicons name="log-out-outline" size={16} color="#fff" />
                  <Text style={styles.dialogLogoutText}>{t.logout}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </Pressable>
      </Modal>

      {/* ── HELP & SUPPORT MODAL ────────────────── */}
      <Modal visible={activeModal === "help"} transparent animationType="slide">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setActiveModal(null)}
        >
          <Animated.View
            entering={FadeIn}
            style={[
              styles.sheet,
              { backgroundColor: C.cardSolid, borderColor: C.border },
            ]}
          >
            <Pressable>
              <View
                style={[styles.sheetHandle, { backgroundColor: C.border }]}
              />

              <View style={styles.sheetHeader}>
                <View>
                  <Text style={[styles.sheetTitle, { color: C.text }]}>
                    {t.helpSupport}
                  </Text>
                  <Text style={[styles.sheetSub, { color: C.sub }]}>
                    We're here to help
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.sheetCloseBtn, { backgroundColor: C.iconBg }]}
                  onPress={() => setActiveModal(null)}
                >
                  <Ionicons name="close" size={18} color={C.sub} />
                </TouchableOpacity>
              </View>

              {/* Help items */}
              {[
                {
                  icon: "mail-outline" as const,
                  title: "Email Support",
                  sub: "support@autolux.com",
                  color: "#5B9CF6",
                },
                {
                  icon: "call-outline" as const,
                  title: "Call Us",
                  sub: "+1 (800) 555-0199",
                  color: "#3DBE78",
                },
                {
                  icon: "chatbubble-ellipses-outline" as const,
                  title: "Live Chat",
                  sub: "Available Mon–Sat, 9am–6pm",
                  color: "#C9A84C",
                },
                {
                  icon: "document-text-outline" as const,
                  title: "FAQ",
                  sub: "Browse common questions",
                  color: "#E8A838",
                },
              ].map((item, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.helpItem,
                    { backgroundColor: C.card, borderColor: C.border },
                  ]}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.helpIconBox,
                      {
                        backgroundColor: `${item.color}18`,
                        borderColor: `${item.color}33`,
                      },
                    ]}
                  >
                    <Ionicons name={item.icon} size={18} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.helpTitle, { color: C.text }]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.helpSub, { color: C.sub }]}>
                      {item.sub}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={15} color={C.sub} />
                </TouchableOpacity>
              ))}

              <View style={{ height: 20 }} />
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>

      {/* ── ABOUT AUTOLUX MODAL ─────────────────── */}
      <Modal
        visible={activeModal === "about"}
        transparent
        animationType="slide"
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setActiveModal(null)}
        >
          <Animated.View
            entering={FadeIn}
            style={[
              styles.sheet,
              { backgroundColor: C.cardSolid, borderColor: C.border },
            ]}
          >
            <Pressable>
              <View
                style={[styles.sheetHandle, { backgroundColor: C.border }]}
              />

              {/* Brand hero */}
              <View style={styles.aboutHero}>
                <LinearGradient
                  colors={["#C9A84C", "#E8C96B"]}
                  style={styles.aboutLogoBox}
                >
                  <Ionicons name="car-sport" size={30} color="#0D1B2A" />
                </LinearGradient>
                <Text style={[styles.aboutBrand, { color: C.text }]}>
                  AutoLux
                </Text>
                <Text style={[styles.aboutTagline, { color: C.sub }]}>
                  Premium Car Care, On Demand
                </Text>
                <View style={styles.aboutVersionBadge}>
                  <Text style={styles.aboutVersionText}>Version 1.0.0</Text>
                </View>
              </View>

              {/* Info rows */}
              {[
                {
                  icon: "shield-checkmark-outline" as const,
                  label: "Trusted by 500+ customers",
                  color: "#3DBE78",
                },
                {
                  icon: "star-outline" as const,
                  label: "4.9★ average rating",
                  color: "#C9A84C",
                },
                {
                  icon: "location-outline" as const,
                  label: "Serving Addis Ababa & beyond",
                  color: "#5B9CF6",
                },
                {
                  icon: "time-outline" as const,
                  label: "Operating since 2022",
                  color: "#E8A838",
                },
              ].map((item, i) => (
                <View
                  key={i}
                  style={[styles.aboutRow, { borderBottomColor: C.border }]}
                >
                  <View
                    style={[
                      styles.aboutIconBox,
                      {
                        backgroundColor: `${item.color}18`,
                        borderColor: `${item.color}33`,
                      },
                    ]}
                  >
                    <Ionicons name={item.icon} size={16} color={item.color} />
                  </View>
                  <Text style={[styles.aboutRowText, { color: C.text }]}>
                    {item.label}
                  </Text>
                </View>
              ))}

              <Text style={[styles.aboutFooter, { color: C.sub }]}>
                © 2024 AutoLux. All rights reserved.
              </Text>

              <TouchableOpacity
                style={[
                  styles.aboutCloseBtn,
                  { backgroundColor: C.input, borderColor: C.border },
                ]}
                onPress={() => setActiveModal(null)}
              >
                <Text style={[styles.aboutCloseBtnText, { color: C.text }]}>
                  {t.close}
                </Text>
              </TouchableOpacity>

              <View style={{ height: 20 }} />
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

/* ── STYLES ─────────────────────────────────────── */
const styles = StyleSheet.create({
  container: { flex: 1 },

  /* HERO */
  hero: { paddingTop: 60, paddingBottom: 32, alignItems: "center" },
  avatarRing: {
    padding: 3,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "rgba(201,168,76,0.5)",
    marginBottom: 14,
  },
  avatarGrad: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0D1B2A",
    letterSpacing: 1,
  },
  heroName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.5,
  },
  heroEmail: { color: "rgba(255,255,255,0.5)", fontSize: 13, marginTop: 4 },
  memberBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
    backgroundColor: "rgba(201,168,76,0.12)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.3)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  memberText: {
    color: "#C9A84C",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  /* STATS */
  statsRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
  },
  statVal: { fontSize: 16, fontWeight: "800" },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },

  /* SECTION LABEL */
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 8,
  },

  /* MENU ITEM */
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 14,
  },
  menuLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  menuText: { fontSize: 14, fontWeight: "500" },

  /* LANG PILL */
  langPill: {
    backgroundColor: "rgba(201,168,76,0.15)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.35)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  langText: { color: "#C9A84C", fontSize: 12, fontWeight: "700" },

  /* LOGOUT BUTTON */
  logoutWrapper: { marginHorizontal: 16, marginTop: 24 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#8B1A1A",
    borderWidth: 1,
    borderColor: "rgba(255,77,77,0.3)",
    padding: 15,
    borderRadius: 14,
  },
  logoutText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  /* BOTTOM SHEET (shared by modals) */
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  sheetTitle: { fontSize: 20, fontWeight: "800" },
  sheetSub: { fontSize: 13, marginTop: 3 },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  /* EDIT PROFILE */
  editAvatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 20,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(201,168,76,0.06)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.15)",
  },
  editAvatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  editAvatarText: { fontSize: 20, fontWeight: "800", color: "#0D1B2A" },
  editAvatarLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },
  editAvatarCurrent: { fontSize: 15, fontWeight: "700" },
  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
    marginBottom: 6,
  },
  input: { flex: 1, fontSize: 14 },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  errorText: { color: "#E85D5D", fontSize: 13 },
  saveBtnWrapper: { borderRadius: 14, overflow: "hidden", marginTop: 16 },
  saveBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 15,
  },
  saveBtnText: { color: "#0D1B2A", fontWeight: "800", fontSize: 15 },
  cancelTouchable: { alignItems: "center", paddingVertical: 14 },
  cancelText: { fontSize: 14, fontWeight: "600" },

  /* CUSTOM LOGOUT DIALOG */
  dialogOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  dialog: {
    width: "100%",
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
  },
  dialogIconBox: { marginBottom: 16 },
  dialogIconGrad: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  dialogTitle: { fontSize: 20, fontWeight: "800", marginBottom: 8 },
  dialogSub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  dialogDivider: { height: 1, width: "100%", marginVertical: 20 },
  dialogActions: { flexDirection: "row", gap: 12, width: "100%" },
  dialogCancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  dialogCancelText: { fontWeight: "700", fontSize: 14 },
  dialogLogoutBtn: { flex: 1, borderRadius: 14, overflow: "hidden" },
  dialogLogoutGrad: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 14,
  },
  dialogLogoutText: { color: "#fff", fontWeight: "800", fontSize: 14 },

  /* HELP & SUPPORT */
  helpItem: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 12,
    marginBottom: 10,
  },
  helpIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  helpTitle: { fontSize: 14, fontWeight: "700" },
  helpSub: { fontSize: 12, marginTop: 2 },

  /* ABOUT */
  aboutHero: { alignItems: "center", paddingVertical: 20 },
  aboutLogoBox: {
    width: 72,
    height: 72,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  aboutBrand: { fontSize: 24, fontWeight: "800", letterSpacing: 2 },
  aboutTagline: { fontSize: 13, marginTop: 4 },
  aboutVersionBadge: {
    marginTop: 10,
    backgroundColor: "rgba(201,168,76,0.12)",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.3)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  aboutVersionText: { color: "#C9A84C", fontSize: 11, fontWeight: "700" },
  aboutRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  aboutIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  aboutRowText: { fontSize: 14, fontWeight: "600" },
  aboutFooter: {
    textAlign: "center",
    fontSize: 12,
    marginTop: 20,
    marginBottom: 16,
  },
  aboutCloseBtn: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  aboutCloseBtnText: { fontWeight: "700", fontSize: 14 },
});
