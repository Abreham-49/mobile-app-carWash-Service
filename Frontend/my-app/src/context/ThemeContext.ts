// src/context/ThemeContext.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@autolux_dark_mode";

export interface ColorPalette {
  bg: string;
  card: string;
  cardSolid: string;
  border: string;
  text: string;
  sub: string;
  iconBg: string;
  headerBg: string;
  tabBarBg: string;
  tabBarBorder: string;
  input: string;
  inputBorder: string;
  placeholder: string;
  gold: string;
  divider: string;
  dangerBorder: string;
}

export const darkColors: ColorPalette = {
  bg: "#0D1B2A",
  card: "rgba(255,255,255,0.04)",
  cardSolid: "#112233",
  border: "rgba(255,255,255,0.07)",
  text: "#fff",
  sub: "rgba(255,255,255,0.4)",
  iconBg: "rgba(201,168,76,0.1)",
  headerBg: "#0D1B2A",
  tabBarBg: "#0D1B2A",
  tabBarBorder: "rgba(255,255,255,0.07)",
  input: "rgba(255,255,255,0.06)",
  inputBorder: "rgba(255,255,255,0.1)",
  placeholder: "rgba(255,255,255,0.3)",
  gold: "#C9A84C",
  divider: "rgba(255,255,255,0.07)",
  dangerBorder: "rgba(232,93,93,0.35)",
};

export const lightColors: ColorPalette = {
  bg: "#F4F8FB",
  card: "rgba(0,0,0,0.02)",
  cardSolid: "#fff",
  border: "#E8EDF2",
  text: "#0D1B2A",
  sub: "#888",
  iconBg: "rgba(201,168,76,0.12)",
  headerBg: "#0D1B2A",
  tabBarBg: "#fff",
  tabBarBorder: "#E8EDF2",
  input: "#fff",
  inputBorder: "#D8E2EC",
  placeholder: "#aaa",
  gold: "#B8922A",
  divider: "#E8EDF2",
  dangerBorder: "rgba(232,93,93,0.35)",
};

export async function loadDarkMode(): Promise<boolean> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    return saved === "true";
  } catch {
    return false;
  }
}

export async function saveDarkMode(value: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, String(value));
  } catch {}
}
