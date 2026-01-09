import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useContext, useEffect, useRef, useState } from "react";
import { translation } from "../../services/translateService";
import IntroContent from "../../components/introContent";
import { Colors } from "../../constants/Colors";
import { LinearGradient } from "expo-linear-gradient";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { ThemeContext } from "../../services/theme/theme";

export default function Intro() {
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const router = useRouter();
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const insets = useSafeAreaInsets();
  const [dot, setDot] = useState<string>("one");

  useEffect(() => {
    const checkDot = async () => {
      const storedDot = await AsyncStorage.getItem("dot");
      setDot(storedDot || "one");
    };
    checkDot();
  }, []);

  const handleContinue = async () => {
    if (dot === "one") {
      await AsyncStorage.setItem("dot", "two");
      setDot("two");
    } else if (dot === "two") {
      await AsyncStorage.setItem("dot", "three");
      setDot("three");
    } else {
      await AsyncStorage.setItem("hasSeenIntro", "true");
      router.replace("/(auth)/login");
    }
  };

  const renderView = () => {
    switch (dot) {
      case "one":
        return (
          <IntroContent
            title={translation("g.title_one")}
            about={translation("g.about_one")}
            img="flower"
          />
        );
      case "two":
        return (
          <IntroContent
            title={translation("g.title_two")}
            about={translation("g.about_two")}
            img="camera"
            isTextLeft={true}
          />
        );
      case "three":
        return (
          <IntroContent
            title={translation("g.title_two")}
            about={translation("g.about_three")}
            secondTitle={translation("g.title_three")}
            hasImg={false}
            isTextLeft={true}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: theme.primaryBackgroundColor },
      ]}
    >
      <View style={styles.content}>{renderView()}</View>

      <View style={[styles.footer, { paddingBottom: insets.bottom - 10 }]}>
        <View style={[styles.dotsContainer, { flexDirection: isRTL? "row-reverse": "row" }]}>
          {["one", "two", "three"].map((item, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                { borderColor: theme.dotsBorderColor },
                dot === item && {
                  backgroundColor: Colors.primaryColor,
                  borderColor: Colors.primaryColor,
                },
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          onPress={handleContinue}
          style={[
            styles.buttonWrapper,
            {
              alignSelf: isRTL ? "flex-start" : "flex-end",
            },
          ]}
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
            <Text style={[styles.buttonText, { color: theme.btnTextColor }]}>
              {dot === "three" ? translation("g.start") : translation("g.next")}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  footer: {
    alignItems: "center",
    justifyContent: "center",
  },
  dotsContainer: {
    justifyContent: "center",
    gap: 20,
    marginBottom: 20,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
  buttonWrapper: {
    alignSelf: "flex-end",
    paddingHorizontal: 20,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 12,
  },
  buttonText: {
    fontWeight: "bold",
    fontSize: 16,
    textAlign: "center",
  },
});
