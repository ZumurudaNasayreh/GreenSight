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

import React, { useContext, useState } from "react";
import { Colors } from "../../constants/Colors";
import { translation } from "../../services/translateService";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { ThemeContext } from "../../services/theme/theme";
import Spacer from "../../components/Spacer";
import { ToastMessages } from "../../services/ToastService";
import { LinearGradient } from "expo-linear-gradient";

const scan = () => {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const [image, setImage] = useState<string | null>(null);

  const pickImage = async () => {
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
      setImage(result.assets[0].uri);
    }
  };

  return (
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
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        style={{ flex: 1, marginTop: insets.top }}
      >
        <View>
          <Image
            source={require("../../assets/ai/aiIcon.png")}
            style={{ height: 150, width: width, tintColor: theme.primaryColor }}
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
                <Text style={[styles.btnText, { color: theme.btnTextColor }]}>
                  {translation("ai.upload_image")}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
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
});
