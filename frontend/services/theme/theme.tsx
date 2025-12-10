import { createContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ThemeContext = createContext({
  colorScheme: "light",
  active: false,
  toggleTheme: () => {}
});

export function ThemeProvider({ children }) {
  const [colorScheme, setColorScheme] = useState("light");
  const [active, setActive] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      const saved = await AsyncStorage.getItem("theme");
      const active = Boolean(await AsyncStorage.getItem("Active"));
      if (saved) setColorScheme(saved);
      if (active) setActive(active);
    };
    loadTheme();
  }, []);

  const toggleTheme = async () => {
    const newTheme = colorScheme === "light" ? "dark" : "light";
    const newActive = colorScheme === "light" ? true : false;
    setColorScheme(newTheme);
    setActive(newActive);
    await AsyncStorage.setItem("theme", newTheme);
    await AsyncStorage.setItem("Active", JSON.stringify(newActive));
  };

  return (
    <ThemeContext.Provider value={{ colorScheme, toggleTheme, active }}>
      {children}
    </ThemeContext.Provider>
  );
}
