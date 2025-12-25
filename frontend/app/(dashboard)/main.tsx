import {
  StyleSheet,
  View,
  Image,
  Pressable,
  Dimensions,
  Animated,
  Easing,
  ScrollView,
} from "react-native";
import {
  useSafeAreaInsets,
  SafeAreaView,
} from "react-native-safe-area-context";
import React, { useContext, useEffect, useRef, useState } from "react";
import { UserContext } from "../../services/auth/auth";
import { useRouter } from "expo-router";
import Spacer from "../../components/Spacer";
import { Colors } from "../../constants/Colors";
import { translation } from "../../services/translateService";
import { ThemeContext } from "../../services/theme/theme";
const { width, height } = Dimensions.get("window");

const Main = () => {
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const screenHeight = Dimensions.get("window").height - 50;

  const tips = [
    translation("g.tip_one"),
    translation("g.tip_two"),
    translation("g.tip_three"),
    translation("g.tip_four"),
    translation("g.tip_five"),
    translation("g.tip_six"),
    translation("g.tip_seven"),
    translation("g.tip_eight"),
  ];

  const [index, setIndex] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  const animateText = () => {
    Animated.timing(translateX, {
      toValue: 300,
      duration: 500,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setIndex((prev) => (prev + 1) % tips.length);
      translateX.setValue(-300);
      Animated.timing(translateX, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
  };

  useEffect(() => {
    const interval = setInterval(animateText, 3000);
    return () => clearInterval(interval);
  }, []);

  const goToPlants = () => {
    router.replace("/(dashboard)/plants");
  };

  const goToFertilizers = () => {
    router.replace("/(dashboard)/fertilizers");
  };

  const goToAI = () => {
    router.replace("/(dashboard)/scan");
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        {
          // paddingTop: insets.top,
          paddingBottom: insets.bottom,
          backgroundColor: theme.backgroundColor,
        },
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContainer,
          { backgroundColor: theme.backgroundColor },
        ]}
      >
        <View style={[styles.container, { height: screenHeight }]}>
          <View style={{ alignItems: "center" }}>
            <Image
              source={require("../../assets/home/homePlant.jpg")}
              style={{ borderRadius: 28, height: 150, width: width - 50 }}
            />
            <Image
              source={require("../../assets/home/homeShadow.png")}
              style={{
                position: "absolute",
                height: 150,
                borderRadius: 28,
                width: width - 50,
              }}
            />
            <View style={styles.overlay}>
              <Animated.Text
                style={[
                  {
                    transform: [{ translateX }],
                  },
                  styles.tipText,
                ]}
              >
                {tips[index]}
              </Animated.Text>
            </View>
          </View>

          <Spacer height={height * 0.05} />

          <View style={styles.contentContainer}>
            <Pressable onPress={goToAI}>
              {colorScheme == "dark" ? (
                <Image
                  source={require("../../assets/home/homeAIDark.png")}
                  style={styles.img}
                />
              ) : (
                <Image
                  source={require("../../assets/home/homeAI.png")}
                  style={styles.img}
                />
              )}
            </Pressable>

            <Pressable onPress={goToFertilizers}>
              {colorScheme == "dark" ? (
                <Image
                  source={require("../../assets/home/homeFertilizersDark.png")}
                  style={styles.img}
                />
              ) : (
                <Image
                  source={require("../../assets/home/homeFertilizers.png")}
                  style={styles.img}
                />
              )}
            </Pressable>

            <Spacer height={height * 0.05} />

            <Pressable onPress={goToPlants}>
              {colorScheme == "dark" ? (
                <Image
                  source={require("../../assets/home/homeGuideDark.png")}
                  style={styles.img}
                />
              ) : (
                <Image
                  source={require("../../assets/home/homeGuide.png")}
                  style={styles.img}
                />
              )}
            </Pressable>

            <Pressable onPress={goToPlants}>
              {colorScheme == "dark" ? (
                <Image
                  source={require("../../assets/home/homeHelpDark.png")}
                  style={styles.img}
                />
              ) : (
                <Image
                  source={require("../../assets/home/homeHelp.png")}
                  style={styles.img}
                />
              )}
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Main;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: "center",
  },
  contentContainer: {
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  overlay: {
    position: "absolute",
    width: "75%",
    alignItems: "center",
    overflow: "hidden",
    height: "100%",
    textAlign:"center",
    justifyContent: 'center'
  },
  tipText: {
    color: "#fff",
    fontSize: width * 0.05,
    fontWeight: "600",
    textShadowColor: "rgba(0,0,0,0.4)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
    fontFamily: Colors.primaryFontBold,
    textAlign: "center",
  },
  scrollContainer: {
    flexGrow: 1,
  },
  img: {
    width: 160,
    height: 160,
  },
});
