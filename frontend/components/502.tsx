import React, { useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
} from "react-native";
import { translation } from "../services/translateService";
import { Colors } from "../constants/Colors";
import { ThemeContext } from "../services/theme/theme";
import { router } from "expo-router";
import Spacer from "./Spacer";
import { useTranslation } from "react-i18next";
const { width, height } = Dimensions.get("window");

const handleBack = () => {
  router.replace("/main");
};
export default function Error() {
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  return (
    <>
      <TouchableOpacity
        onPress={handleBack}
        style={{
          height: 50,
          alignItems: "center",
          justifyContent: "center",
          alignSelf: isRTL ? "flex-end" : "flex-start",
        }}
      >
        <View
          style={{
            flexDirection: isRTL ? "row-reverse" : "row",
            alignItems: "center",
          }}
        >
          <Image
            source={require("../assets/items/arrow.png")}
            style={[
              { tintColor: theme.primaryColor, bottom: 0 },
              isRTL && { transform: [{ rotate: "180deg" }] },
            ]}
          />
          <Text style={[styles.back, { color: theme.primaryColor }]}>
            {translation("g.home")}
          </Text>
        </View>
      </TouchableOpacity>

      <View
        style={[styles.line, { backgroundColor: theme.lineBackgroundColor }]}
      />
      <View
        style={{
          flex: 1,
          alignItems: "center",
        }}
      >
        {colorScheme === "dark" ? (
          <Image source={require("../assets/items/error/502_dark.png")} />
        ) : (
          <Image source={require("../assets/items/error/502.png")} />
        )}
        <View
          style={{
            justifyContent: "center",
            alignItems: "center",
            top: -height * 0.05,
          }}
        >
          <Text
            style={{
              fontSize: width * 0.1,
              fontFamily: Colors.primaryFontBold,
              color: theme.primaryColor,
            }}
          >
            {translation("g.oops")}
          </Text>
          <Spacer height={25} />
          <Text
            style={{
              fontSize: width * 0.05,
              fontFamily: Colors.primaryFontBold,
              color: theme.primaryColor,
              textAlign: "center",
            }}
          >
            {translation("g.502")}
          </Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  line: {
    width: width,
    height: 3,
  },
  back: {
    color: Colors.primaryColor,
    fontFamily: Colors.primaryFontBold,
    fontSize: 20,
  },
});
