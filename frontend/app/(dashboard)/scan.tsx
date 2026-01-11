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

import { useContext, useEffect, useState } from "react";
import { Colors } from "../../constants/Colors";
import { translation } from "../../services/translateService";
import * as ImagePicker from "expo-image-picker";
import { ThemeContext } from "../../services/theme/theme";
import Spacer from "../../components/Spacer";
import { ToastMessages } from "../../services/ToastService";
import { LinearGradient } from "expo-linear-gradient";
import Loading from "../../components/loading";
import { UserContext } from "../../services/auth/auth";
import { AI } from "../../services/items/itemsService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ConfirmModal from "../../components/ConfirmModal";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";

const scan = () => {
  const insets = useSafeAreaInsets();
  const { refreshToken, token, logout } = useContext(UserContext);
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, any> | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [errorModel, setErrorModel] = useState(false);
  const data = result;
  const lan = i18n.language;
  const SECTION_CONFIG = {
    symptoms: "ai.disease_sympotoms",
    health_signs: "ai.healthy_sings",
    treatments: "ai.disease_treat",
    maintenances: "ai.healthy_care",
    preventions: "ai.prevention",
  };

  const TEXT_FIELDS = {
    plant: "ai.plant",
    status: "ai.status",
    description: "ai.disease",
    quick_note: "ai.quick_note",
  };

  useEffect(() => {
    const loadAiResult = async () => {
      const aiResult = await AsyncStorage.getItem("aiResult");
      if (aiResult) setResult(JSON.parse(aiResult));
    };
    loadAiResult();
  }, []);

  const pickImage = async () => {
    const form = new FormData();
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      ToastMessages.info(translation("g.permission_needed"));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      const fileType = result.assets[0].uri.endsWith(".png")
        ? "image/png"
        : "image/jpeg";

      form.append("img", {
        uri: result.assets[0].uri,
        type: fileType,
        name: result.assets[0].uri.split("/").pop(),
      } as any);

      setLoading(true);
      const data = await AI(token, refreshToken, form);

      if (!data.success && data.error === "LOGOUT_REQUIRED") {
        ToastMessages.error(translation("errors.logout_required"));
        setErrorModel(true);
        setLoading(false);
        return;
      }

      if (!data.success) {
        ToastMessages.error(translation("errors.server_error"));
        setLoading(false);
        return;
      }

      if (data.data) {
        const aiResult = data.data;
        aiResult.img = result.assets[0].uri;
        setResult(aiResult);
        await AsyncStorage.setItem("aiResult", JSON.stringify(aiResult));
        setLoading(false);
      }
    }
  };

  const handledelete = async () => {
    setLoading(true);
    setTimeout(async () => {
      await AsyncStorage.removeItem("aiResult");
      setResult(null);
      setLoading(false);
    }, 1500);
  };

  const handleLogout = async () => {
    setErrorModel(false);
    setLoading(true);
    const data = await logout(token, refreshToken);
    if (data) {
      setLoading(false);
      router.replace("/login");
      return;
    }
    setLoading(false);
    return;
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
        <ScrollView
          contentContainerStyle={{ paddingBottom: 110 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          style={{ flex: 1, marginTop: insets.top }}
        >
          {!result ? (
            <View>
              <Image
                source={require("../../assets/ai/aiIcon.png")}
                style={{
                  height: 150,
                  width: width,
                  tintColor: theme.primaryColor,
                }}
                resizeMode="contain"
              />
              <Spacer height={height * 0.15} />
              <View style={{ alignItems: "center" }}>
                <Text style={[styles.text, { color: theme.primaryColor }]}>
                  {translation("ai.ai_about")}
                </Text>
              </View>
              <Spacer height={height * 0.15} />
              <View style={{ alignItems: "center" }}>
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
                    onPress={pickImage}
                    style={{ width: "100%", alignItems: "center" }}
                  >
                    <Text
                      style={[styles.btnText, { color: theme.btnTextColor }]}
                    >
                      {translation("ai.upload_image")}
                    </Text>
                  </TouchableOpacity>
                </LinearGradient>
                <Spacer height={height * 0.03} />
                <Text style={{ color: "red" }}>
                  {translation("ai.warning")}
                </Text>
              </View>
            </View>
          ) : (
            <>
              <View
                style={{
                  height: 200,
                  width: width - width * 0.1,
                  justifyContent: "center",
                  alignItems: "center",
                  marginLeft: width * 0.05,
                  marginRight: width * 0.05,
                }}
              >
                <Image
                  source={{ uri: result.img }}
                  style={{ borderRadius: 28, height: "100%", width: "100%" }}
                />
              </View>
              <Spacer height={height * 0.02} />
              <View
                style={[
                  styles.line,
                  { backgroundColor: theme.lineBackgroundColor },
                ]}
              ></View>
              {Object.entries(TEXT_FIELDS).map(([key, label]) => {
                if (!data[lan]?.[key]) return null;

                return (
                  <View key={key}>
                    <Text
                      style={[
                        styles.mainText,
                        {
                          color: theme.primaryColor,
                          textAlign: isRTL ? "right" : "left",
                        },
                      ]}
                    >
                      {translation(label)}
                    </Text>

                    <View style={styles.subText}>
                      <Text
                        style={[
                          styles.aiText,
                          {
                            color: theme.primaryColor,
                            textAlign: isRTL ? "right" : "left",
                          },
                        ]}
                      >
                        {data[lan][key]}
                      </Text>
                    </View>

                    <Spacer height={height * 0.02} />
                    <View
                      style={[
                        styles.line,
                        { backgroundColor: theme.lineBackgroundColor },
                      ]}
                    />
                  </View>
                );
              })}
              {Object.entries(SECTION_CONFIG).map(([key, title]) => {
                if (!data[lan]?.[key]) return null;

                return (
                  <View key={key}>
                    <Text
                      style={[
                        styles.mainText,
                        {
                          color: theme.primaryColor,
                          textAlign: isRTL ? "right" : "left",
                        },
                      ]}
                    >
                      {translation(title)}
                    </Text>

                    <View style={styles.subText}>
                      {Object.values(data[lan][key]).map((item, index) => (
                        <Text
                          key={index}
                          style={[
                            styles.aiText,
                            {
                              color: theme.primaryColor,
                              textAlign: isRTL ? "right" : "left",
                            },
                          ]}
                        >
                          • {item as string}
                        </Text>
                      ))}
                    </View>

                    <Spacer height={height * 0.02} />
                    <View
                      style={[
                        styles.line,
                        { backgroundColor: theme.lineBackgroundColor },
                      ]}
                    />
                  </View>
                );
              })}
              <TouchableOpacity
                onPress={() => setShowModal(true)}
                style={{
                  width: "100%",
                  alignItems: "center",
                  backgroundColor: "red",
                  height: height * 0.05,
                  justifyContent: "center",
                  borderRadius: 10,
                  marginTop: width * 0.03,
                }}
              >
                <Text style={[styles.btnText, { color: "black" }]}>
                  {translation("ai.delete")}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
      <ConfirmModal
        visible={showModal}
        message={translation("g.sure", {
          Action: translation("g.delete"),
        })}
        onCancel={() => setShowModal(false)}
        onConfirm={() => {
          setShowModal(false);
          handledelete();
        }}
      />
      <ConfirmModal
        visible={errorModel}
        isLogout={true}
        onConfirm={handleLogout}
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
  text: {
    fontSize: width * 0.06,
    fontFamily: Colors.primaryFontBold,
    width: width - 50,
    textAlign: "center",
  },
  button: {
    width: "80%",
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
    marginLeft: width * 0.03,
    marginRight: width * 0.03,
    marginTop: width * 0.02,
  },
  subText: {
    marginLeft: width * 0.07,
    marginRight: width * 0.07,
  },
});
