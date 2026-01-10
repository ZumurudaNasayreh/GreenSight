import { initI18n } from "../services/translateService";
import { Slot } from "expo-router";
import { UserProvider } from "../services/auth/auth";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";
import { useEffect, useContext, useState } from "react";
import { ThemeProvider } from "../services/theme/theme";
import {
  InternetProvider,
  InternetContext,
} from "../services/internet/internet";
import NoInternet from "../components/NoInternet";
import Loading from "../components/loading";

function RootContent() {
  const { isConnected } = useContext(InternetContext);
  const [showNoInternet, setShowNoInternet] = useState(false);
  const [loadingInternetCheck, setLoadingInternetCheck] = useState(false);

  useEffect(() => {
    if (!isConnected) {
      setLoadingInternetCheck(true);
      setTimeout(() => {
        setLoadingInternetCheck(false);
        setShowNoInternet(true);
      }, 3000);
    } else {
      if (showNoInternet) {
        setLoadingInternetCheck(true);
        setTimeout(() => {
          setLoadingInternetCheck(false);
          setShowNoInternet(false);
        }, 3000);
      }
    }
  }, [isConnected]);

  return (
    <>
      <Slot />

      <Loading visible={loadingInternetCheck} text={"GreenSight"} />

      {showNoInternet && !isConnected && <NoInternet onRetry={() => {}} />}

      <Toast />
    </>
  );
}

export default function RootLayout() {
  const [i18nReady, setI18nReady] = useState(false);
  useEffect(() => {
    const setIntroSeen = async () => {
      await AsyncStorage.setItem("dot", "one");
    };
    setIntroSeen();
  }, []);

  useEffect(() => {
    const init = async () => {
      await initI18n();
      setI18nReady(true);
    };
    init();
  }, []);

  const [fontsLoaded] = useFonts({
    PlayfairDisplay: require("../assets/font/PlayfairDisplay-VariableFont_wght.ttf"),
    "PlayfairDisplay-Italic": require("../assets/font/PlayfairDisplay-Italic-VariableFont_wght.ttf"),
    "PlayfairDisplay-Bold": require("../assets/font/PlayfairDisplay-ExtraBold.ttf"),
  });

  if (!i18nReady || !fontsLoaded) {
    return <Loading visible text="GreenSight" />;
  }

  return (
    <ThemeProvider>
      <UserProvider>
        <InternetProvider>
          <RootContent />
        </InternetProvider>
      </UserProvider>
    </ThemeProvider>
  );
}
