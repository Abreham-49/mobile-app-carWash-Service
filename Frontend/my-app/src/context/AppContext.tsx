// src/context/AppContext.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useColorScheme } from "react-native";
import {
  ColorPalette,
  darkColors,
  lightColors,
  loadDarkMode,
  saveDarkMode,
} from "./ThemeContext";
import {
  Lang,
  Translations,
  translations,
  loadLang,
  saveLang,
} from "./LanguageContext";
import API from "../api/client";

/* ── USER TYPE ──────────────────────────────────── */
export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

/* ── CONTEXT TYPE ───────────────────────────────── */
interface AppContextValue {
  // Theme
  darkMode: boolean;
  toggleDarkMode: () => void;
  C: ColorPalette;

  // Language
  lang: Lang;
  toggleLang: () => void;
  t: Translations;

  // Auth / User
  user: User | null;
  userLoading: boolean;
  refreshUser: () => Promise<void>;
  clearUser: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

/* ── PROVIDER ───────────────────────────────────── */
export function AppProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();

  // Theme state
  const [darkMode, setDarkMode] = useState(systemScheme === "dark");
  const [darkLoaded, setDarkLoaded] = useState(false);

  // Language state
  const [lang, setLang] = useState<Lang>("en");
  const [langLoaded, setLangLoaded] = useState(false);

  // User state
  const [user, setUser] = useState<User | null>(null);
  const [userLoading, setUserLoading] = useState(true);

  // Load persisted dark mode
  useEffect(() => {
    loadDarkMode().then((val) => {
      setDarkMode(val);
      setDarkLoaded(true);
    });
  }, []);

  // Load persisted language
  useEffect(() => {
    loadLang().then((val) => {
      setLang(val);
      setLangLoaded(true);
    });
  }, []);

  // Persist dark mode changes
  useEffect(() => {
    if (darkLoaded) saveDarkMode(darkMode);
  }, [darkMode, darkLoaded]);

  // Persist language changes
  useEffect(() => {
    if (langLoaded) saveLang(lang);
  }, [lang, langLoaded]);

  // Load user on mount
  const refreshUser = useCallback(async () => {
    setUserLoading(true);
    try {
      const res = await API.get("/me");
      setUser(res.data.data?.user ?? res.data.data ?? null);
    } catch {
      setUser(null);
    } finally {
      setUserLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const toggleLang = () => setLang((l) => (l === "en" ? "am" : "en"));
  const clearUser = () => setUser(null);

  const value: AppContextValue = {
    darkMode,
    toggleDarkMode,
    C: darkMode ? darkColors : lightColors,
    lang,
    toggleLang,
    t: translations[lang],
    user,
    userLoading,
    refreshUser,
    clearUser,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/* ── HOOK ───────────────────────────────────────── */
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
