import { createContext, useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

export const InternetContext = createContext({ isConnected: true });

export function InternetProvider({ children }) {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsub = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
    });

    return () => unsub();
  }, []);

  return (
    <InternetContext.Provider value={{ isConnected }}>
      {children}
    </InternetContext.Provider>
  );
}
