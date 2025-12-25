import {
  View,
  Text,
  StyleSheet,
  Button,
  ActivityIndicator,
  Image,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { useContext, useState } from "react";
import Loading from "./loading";
import { ThemeContext } from "../services/theme/theme";
import { Colors } from "../constants/Colors";
import { translation } from "../services/translateService";
import Spacer from "./Spacer";
import { LinearGradient } from "expo-linear-gradient";
import {
  useSafeAreaInsets,
  SafeAreaView,
} from "react-native-safe-area-context";
const { width, height } = Dimensions.get("window");

export default function NoInternet({ onRetry }) {
  const [loading, setLoading] = useState(false);
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const insets = useSafeAreaInsets();

  const retry = async () => {
    setLoading(true);

    setTimeout(async () => {
      const state = await NetInfo.fetch();

      if (state.isConnected) {
        onRetry();
      } else {
        setLoading(false);
      }
    }, 3000);
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          backgroundColor: theme.backgroundColor,
        },
      ]}
    >
      <Image
        source={require("../assets/noInternet/noInternet.png")}
        resizeMode="contain"
        style={[{ width: width * 0.7, height: width * 0.7 }]}
      />
      <Text style={[styles.title, { color: Colors.primaryColor }]}>
        {translation("noInternet.oops")}
      </Text>
      <Spacer height={height * 0.05} />
      <Text style={styles.text}>
        {translation("noInternet.no_internet_connection")}
      </Text>
      <Spacer height={height * 0.01} />
      <Text style={styles.secondText}>
        {translation("noInternet.check_your_connection_and_try_again")}
      </Text>
      <Spacer height={height * 0.05} />

      <LinearGradient
        colors={[theme.linearGradientColorOne, theme.linearGradientColorTwo]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.button}
      >
        <TouchableOpacity
          onPress={retry}
          style={{ width: "100%", alignItems: "center" }}
        >
          <Text style={styles.btnText}>
            {translation("noInternet.try_again")}
          </Text>
        </TouchableOpacity>
      </LinearGradient>

      <Loading text={"GreenSight"} visible={loading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    zIndex: 9999,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  title: {
    fontSize: 60,
    fontFamily: Colors.primaryFontBold,
    textAlign: "center",
  },
  secondText: {
    fontSize: 30,
    fontFamily: Colors.primaryFontBold,
    color: Colors.primaryColor,
    textAlign: "center",
  },
  text: {
    fontSize: 20,
    marginTop: 10,
    color: "red",
    fontFamily: Colors.primaryFontBold,
    textAlign: "center",
  },
  button: {
    width: "60%",
    borderRadius: 16,
    paddingVertical: height * 0.02,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.25,
    elevation: 4,
  },
  btnText: {
    width: "100%",
    textAlign: "center",
    color: "#fff",
    fontWeight: "bold",
    fontSize: width * 0.045,
  },
});
