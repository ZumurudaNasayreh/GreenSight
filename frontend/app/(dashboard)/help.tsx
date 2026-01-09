import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  useSafeAreaInsets,
  SafeAreaView,
} from "react-native-safe-area-context";
const { width, height } = Dimensions.get("window");
import { useContext, useState } from "react";
import { Colors } from "../../constants/Colors";
import { translation } from "../../services/translateService";
import { ThemeContext } from "../../services/theme/theme";
import Spacer from "../../components/Spacer";
import { LinearGradient } from "expo-linear-gradient";
import Loading from "../../components/loading";
import ConfirmModal from "../../components/ConfirmModal";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";

const scan = () => {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(true);
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";

  const handleBack = () => {
    router.replace("/main");
  };

  return (
    <>
      <SafeAreaView
        style={[
          styles.safeArea,
          {
            paddingBottom: insets.bottom,
            backgroundColor: theme.secondaryBackgroundColor,
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleBack}
          style={{
            alignSelf: isRTL ? "flex-end" : "flex-start",
            height: 50,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              flexDirection: isRTL ? "row-reverse" : "row",
              alignItems: "center",
            }}
          >
            <Image
              source={require("../../assets/help/arrow.png")}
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
        ></View>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 110 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          style={{ flex: 1, marginTop: insets.top }}
        >
          <View>
            <Image
              source={
                colorScheme == "dark"
                  ? require("../../assets/help/help_dark.png")
                  : require("../../assets/help/help.png")
              }
              style={{
                height: 200,
                width: width,
              }}
              resizeMode="contain"
            />
            <Spacer height={height * 0.05} />
            <View style={{ alignItems: "center" }}>
              <Text
                style={[
                  styles.text,
                  { color: theme.primaryColor, fontSize: width * 0.1 },
                ]}
              >
                {translation("help.header")}
              </Text>
              <Text style={[styles.text, { color: theme.primaryColor }]}>
                {translation("help.secound_header")}
              </Text>
              <Spacer height={height * 0.07} />
              <Text style={[styles.text, { color: theme.primaryColor }]}>
                {translation("help.donation")}
              </Text>
            </View>
            <Spacer height={height * 0.05} />
            <View
              style={{
                alignItems: "center",
                flexDirection: isRTL ? "row-reverse" : "row",
                width: width,
                justifyContent: "space-evenly",
              }}
            >
              <LinearGradient
                colors={[
                  theme.linearGradientColorOne,
                  theme.linearGradientColorTwo,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.button}
              >
                <TouchableOpacity
                // onPress={pickImage}
                // style={{ width: "100%", alignItems: "center" }}
                >
                  <Text style={[styles.btnText, { color: theme.btnTextColor }]}>
                    {/* {translation("ai.upload_image")} */}Tree
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
              <LinearGradient
                colors={[
                  theme.linearGradientColorOne,
                  theme.linearGradientColorTwo,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.button}
              >
                <TouchableOpacity
                  // onPress={pickImage}
                  style={{ width: "100%", alignItems: "center" }}
                >
                  <Text style={[styles.btnText, { color: theme.btnTextColor }]}>
                    {/* {translation("ai.upload_image")} */} Financial
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
              <LinearGradient
                colors={[
                  theme.linearGradientColorOne,
                  theme.linearGradientColorTwo,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.button}
              >
                <TouchableOpacity
                  // onPress={pickImage}
                  style={{ width: "100%", alignItems: "center" }}
                >
                  <Text style={[styles.btnText, { color: theme.btnTextColor }]}>
                    {/* {translation("ai.upload_image")} */} Time and Effort
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
      <ConfirmModal
        visible={showModal}
        isLogout={true}
        message={translation("update.info")}
        onConfirm={() => setShowModal(false)}
      />
      <Loading text={"GreenSight"} visible={loading} />
    </>
  );
};

export default scan;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  back: {
    fontFamily: Colors.primaryFontBold,
    fontSize: 20,
  },
  text: {
    fontSize: width * 0.05,
    fontFamily: Colors.primaryFontBold,
    textAlign: "center",
  },
  button: {
    borderRadius: 16,
    paddingVertical: height * 0.02,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.25,
    elevation: 4,
    paddingHorizontal: height * 0.02,
    width: width * 0.3,
    height: width * 0.3,
  },
  btnText: {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: width * 0.045,
  },
  line: {
    width: width,
    height: 2,
  },
  aiText: {
    fontSize: width * 0.04,
  },
  mainText: {
    fontSize: width * 0.05,
    fontFamily: Colors.primaryFontBold,
  },
  subText: {
    marginLeft: width * 0.02,
  },
  margin: {
    marginLeft: width * 0.05,
    marginRight: width * 0.05,
  },
});
