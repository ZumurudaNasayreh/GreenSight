import React, { useContext, useEffect, useRef, useState } from "react";
import { View, StyleSheet, Pressable, Animated } from "react-native";
import { usePathname, useRouter } from "expo-router";
import { Colors } from "../constants/Colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { UserContext } from "../services/auth/auth";
import { ThemeContext } from "../services/theme/theme";
import ConfirmModal from "./ConfirmModal";
import { translation } from "../services/translateService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";

const BottomBar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const { user } = useContext(UserContext);
  const [showModal, setShowModal] = useState(false);
  const [path, setPath] = useState("");
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const homeLift = useRef(new Animated.Value(0)).current;
  const scanLift = useRef(new Animated.Value(0)).current;
  const saveLift = useRef(new Animated.Value(0)).current;
  const addLift = useRef(new Animated.Value(0)).current;
  const profileLift = useRef(new Animated.Value(0)).current;
  const deleteLift = useRef(new Animated.Value(0)).current;

  const animateIcon = (animatedValue, isActive) => {
    Animated.spring(animatedValue, {
      toValue: isActive ? -35 : 0,
      useNativeDriver: true,
      friction: 6,
    }).start();
  };

  useEffect(() => {
    animateIcon(homeLift, pathname === "/main");
    animateIcon(scanLift, pathname === "/scan");
    animateIcon(saveLift, pathname === "/save");
    animateIcon(addLift, pathname === "/add");
    animateIcon(profileLift, pathname === "/profile");
    animateIcon(deleteLift, pathname === "/delete");
  }, [pathname]);

  const handleGo = async () => {
    await AsyncStorage.setItem("editMode", "false");
    router.replace(path);
  };

  const handleHomePress = async () => {
    const editMode = await AsyncStorage.getItem("editMode");
    console.log(editMode);
    if (pathname !== "/main")
      if (pathname === "/profile" && editMode === "true") {
        setShowModal(true);
        setPath("/main");
      } else {
        router.push("/(dashboard)/main");
      }
  };
  const handleDeletePress = async () => {
    const editMode = await AsyncStorage.getItem("editMode");
    if (pathname !== "/delete")
      if (pathname === "/profile" && editMode === "true") {
        setShowModal(true);
        setPath("/delete");
      } else {
        router.push("/(dashboard)/delete");
      }
  };
  const handleScanPress = async () => {
    const editMode = await AsyncStorage.getItem("editMode");
    if (pathname !== "/scan")
      if (pathname === "/profile" && editMode === "true") {
        setShowModal(true);
        setPath("/scan");
      } else {
        router.push("/(dashboard)/scan");
      }
  };
  const handleAddPress = async () => {
    const editMode = await AsyncStorage.getItem("editMode");
    if (pathname !== "/add")
      if (pathname === "/profile" && editMode === "true") {
        setShowModal(true);
        setPath("/add");
      } else {
        router.push("/(dashboard)/add");
      }
  };
  const handleSavePress = async () => {
    const editMode = await AsyncStorage.getItem("editMode");
    if (pathname !== "/save")
      if (pathname === "/profile" && editMode === "true") {
        setShowModal(true);
        setPath("/save");
      } else {
        router.push("/(dashboard)/save");
      }
  };
  const handleProfilePress = () => {
    if (pathname !== "/profile") router.push("/(dashboard)/profile");
  };

  return (
    <>
      <View
        style={[
          styles.container,
          {
            paddingBottom: insets.bottom,
            borderTopColor: theme.bottomBorderTopColor,
            backgroundColor: theme.bottomBackgroundColor,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <Pressable onPress={handleHomePress} style={styles.iconContainer}>
          {pathname === "/main" && (
            <View style={styles.circleWrapper}>
              <View
                style={[
                  styles.activeCircle,
                  {
                    backgroundColor: theme.bottomBackgroundColor,
                    borderTopColor: theme.bottomBorderTopColor,
                    borderRightColor: theme.bottomBorderTopColor,
                    borderWidth: 1,
                  },
                ]}
              />
            </View>
          )}
          <Animated.Image
            source={require("../assets/home/homeIcon.png")}
            style={[
              {
                width: 36,
                height: 34,
                transform: [{ translateY: homeLift }],
                tintColor: theme.iconBar,
              },
            ]}
          />
        </Pressable>

        <Pressable onPress={handleScanPress} style={styles.iconContainer}>
          {pathname === "/scan" && (
            <View style={styles.circleWrapper}>
              <View
                style={[
                  styles.activeCircle,
                  {
                    backgroundColor: theme.bottomBackgroundColor,
                    borderTopColor: theme.bottomBorderTopColor,
                    borderRightColor: theme.bottomBorderTopColor,
                    borderWidth: 1,
                  },
                ]}
              />
            </View>
          )}
          <Animated.Image
            source={require("../assets/home/scanIcon.png")}
            style={[
              {
                width: 31,
                height: 31,
                transform: [{ translateY: scanLift }],
                tintColor: theme.iconBar,
              },
            ]}
          />
        </Pressable>

        {user?.isAdmin && (
          <Pressable onPress={handleDeletePress} style={styles.iconContainer}>
            {pathname === "/delete" && (
              <View style={styles.circleWrapper}>
                <View
                  style={[
                    styles.activeCircle,
                    {
                      backgroundColor: theme.bottomBackgroundColor,
                      borderTopColor: theme.bottomBorderTopColor,
                      borderRightColor: theme.bottomBorderTopColor,
                      borderWidth: 1,
                    },
                  ]}
                />
              </View>
            )}
            <Animated.Image
              source={require("../assets/home/deleteIcon.png")}
              style={[
                {
                  width: 36,
                  height: 34,
                  transform: [{ translateY: deleteLift }],
                  tintColor: theme.iconBar,
                },
              ]}
            />
          </Pressable>
        )}

        {user?.isAdmin && (
          <Pressable onPress={handleAddPress} style={styles.iconContainer}>
            {pathname === "/add" && (
              <View style={styles.circleWrapper}>
                <View
                  style={[
                    styles.activeCircle,
                    {
                      backgroundColor: theme.bottomBackgroundColor,
                      borderTopColor: theme.bottomBorderTopColor,
                      borderRightColor: theme.bottomBorderTopColor,
                      borderWidth: 1,
                    },
                  ]}
                />
              </View>
            )}
            <Animated.Image
              source={require("../assets/home/addIcon.png")}
              style={[
                {
                  width: 31,
                  height: 31,
                  transform: [{ translateY: addLift }],
                  tintColor: theme.iconBar,
                },
              ]}
            />
          </Pressable>
        )}

        <Pressable onPress={handleSavePress} style={styles.iconContainer}>
          {pathname === "/save" && (
            <View style={styles.circleWrapper}>
              <View
                style={[
                  styles.activeCircle,
                  {
                    backgroundColor: theme.bottomBackgroundColor,
                    borderTopColor: theme.bottomBorderTopColor,
                    borderRightColor: theme.bottomBorderTopColor,
                    borderWidth: 1,
                  },
                ]}
              />
            </View>
          )}
          <Animated.Image
            source={require("../assets/home/saveIcon.png")}
            style={[
              {
                width: 28,
                height: 33,
                transform: [{ translateY: saveLift }],
                tintColor: theme.iconBar,
              },
            ]}
          />
        </Pressable>

        <Pressable onPress={handleProfilePress} style={styles.iconContainer}>
          {pathname === "/profile" && (
            <View style={styles.circleWrapper}>
              <View
                style={[
                  styles.activeCircle,
                  {
                    backgroundColor: theme.bottomBackgroundColor,
                    borderTopColor: theme.bottomBorderTopColor,
                    borderRightColor: theme.bottomBorderTopColor,
                    borderWidth: 1,
                  },
                ]}
              />
            </View>
          )}
          <Animated.Image
            source={require("../assets/home/profileIcon.png")}
            style={[
              {
                width: 28,
                height: 33,
                transform: [{ translateY: profileLift }],
                tintColor: theme.iconBar,
              },
            ]}
          />
        </Pressable>
      </View>
      <ConfirmModal
        visible={showModal}
        message={`${translation("g.sure", {
          Action: translation("g.exit_edit_mode"),
        })}`}
        onCancel={() => setShowModal(false)}
        onConfirm={() => {
          setShowModal(false);
          handleGo();
        }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.primaryColor,
    justifyContent: "space-around",
    alignItems: "center",
    height: 100,
    borderTopWidth: 1,
    elevation: 8,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: -2 },
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  circleWrapper: {
    position: "absolute",
    width: 100,
    height: 50,
    top: -71.5,
  },
  activeCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    transform: [{ rotate: "-45deg" }],
    borderColor: "transparent",
  },
});

export default BottomBar;
