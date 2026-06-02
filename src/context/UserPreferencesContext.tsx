import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { UserPrefs } from "../types";

interface UserPreferencesContextValue {
  prefs: UserPrefs;
  updatePrefs: (partial: Partial<UserPrefs>) => void;
  savePrefs: (partial: Partial<UserPrefs>) => void;
}

const DEFAULT_PREFS: UserPrefs = {
  favoriteGame: "Valorant",
  favoriteGameEnabled: true,
  prioritizeNew: true,
  hideSeen: false,
  engagementSensitivity: 50,
  autoScroll: false,
  globalMuted: false,
};

const UserPreferencesContext =
  createContext<UserPreferencesContextValue | null>(null);

export function UserPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [prefs, setPrefs] = useState<UserPrefs>(DEFAULT_PREFS);

  const updatePrefs = useCallback((partial: Partial<UserPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...partial }));
  }, []);

  const savePrefs = useCallback((partial: Partial<UserPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...partial }));
  }, []);

  const value = useMemo(
    () => ({ prefs, updatePrefs, savePrefs }),
    [prefs, updatePrefs, savePrefs],
  );

  return (
    <UserPreferencesContext.Provider value={value}>
      {children}
    </UserPreferencesContext.Provider>
  );
}

export function useUserPreferences(): UserPreferencesContextValue {
  const ctx = useContext(UserPreferencesContext);
  if (!ctx)
    throw new Error(
      "useUserPreferences must be inside UserPreferencesProvider",
    );
  return ctx;
}
