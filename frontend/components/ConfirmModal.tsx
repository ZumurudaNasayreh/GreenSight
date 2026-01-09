import React, { useContext, useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Image,
  Dimensions,
} from "react-native";
import { BlurView } from "expo-blur";
import { translation } from "../services/translateService";
import { Colors } from "../constants/Colors";
import { ThemeContext } from "../services/theme/theme";
const { width } = Dimensions.get("window");

export default function ConfirmModal({
  visible,
  message = "",
  onConfirm,
  isEdit = false,
  isLogout = false,
  errorMessage = "",
  onCancel = () => {},
}) {
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visible) {
      setPassword("");
      setError("");
    }
  }, [visible]);

  useEffect(() => {
    setError(errorMessage);
  }, [errorMessage]);

  const handleConfirm = () => {
    if (isEdit) {
      onConfirm(password);
    } else {
      onConfirm();
    }
  };

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <BlurView
          intensity={50}
          tint={colorScheme as "light" | "dark"}
          style={styles.blur}
        >
          {!isLogout ? (
            <View
              style={[
                styles.container,
                {
                  backgroundColor: theme.confirmBackgroundColor,
                  outlineColor: theme.confirmOutLine,
                },
              ]}
            >
              <Text style={[styles.title, { color: theme.confirmTextColor }]}>
                {translation("g.please_wait")}
              </Text>

              <Text style={[styles.message, { color: theme.confirmTextColor }]}>
                {message}
              </Text>

              {isEdit && (
                <>
                  <View style={styles.passwordRow}>
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      placeholderTextColor={theme.confirmPlaceholderColor}
                      secureTextEntry={!showPassword}
                      style={[
                        styles.inputPass,
                        {
                          color: theme.confirmTextColor,
                          borderColor: theme.confirmBorderColor,
                        },
                      ]}
                    />

                    <TouchableOpacity
                      onPress={() => setShowPassword((prev) => !prev)}
                      style={styles.eyeButton}
                    >
                      <Text style={{ fontSize: 18 }}>
                        {showPassword ? (
                          <Image
                            source={require("../assets/confirmModel/show_password.png")}
                            resizeMode="contain"
                            style={{ tintColor: theme.primaryColor }}
                          />
                        ) : (
                          <Image
                            source={require("../assets/confirmModel/no_show_password.png")}
                            style={{ tintColor: theme.primaryColor }}
                            resizeMode="contain"
                          />
                        )}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {error ? (
                    <View style={{ marginBottom: 10 }}>
                      <Text style={[styles.errorText]}>{error} ❗</Text>
                    </View>
                  ) : null}
                </>
              )}

              <View style={styles.buttonsRow}>
                <TouchableOpacity
                  style={[
                    styles.btn,
                    {
                      backgroundColor:
                        isEdit && !password
                          ? theme.disabledButtonBackground
                          : theme.confirmButtonBackgroundColor,
                      borderColor: theme.confirmBorderColor,
                      opacity: isEdit && !password ? 0.6 : 1,
                    },
                  ]}
                  onPress={handleConfirm}
                  disabled={isEdit && !password}
                >
                  <Text
                    style={[
                      styles.text,
                      { color: theme.confirmButtonTextColor },
                    ]}
                  >
                    {isEdit ? translation("g.confirm") : translation("g.yes")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.btn,
                    {
                      backgroundColor: theme.confirmButtonBackgroundColor,
                      borderColor: theme.confirmBorderColor,
                    },
                  ]}
                  onPress={onCancel}
                >
                  <Text
                    style={[
                      styles.text,
                      { color: theme.confirmButtonTextColor },
                    ]}
                  >
                    {isEdit ? translation("g.later") : translation("g.no")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.modelContainer,
                {
                  backgroundColor: theme.confirmBackgroundColor,
                  outlineColor: theme.confirmOutLine,
                },
              ]}
            >
              <View
                style={[
                  styles.doneCricle,
                  {
                    backgroundColor: theme.primaryColor,
                    borderColor: theme.bordercricleColor,
                  },
                ]}
              >
                <Image
                  source={require("../assets/items/error/error.png")}
                  style={{ width: 100 }}
                  resizeMode="contain"
                />
              </View>
              <Text style={[styles.message, { color: theme.confirmTextColor }]}>
                {message || translation("errors.logout_required")}
              </Text>
              <View style={{ flexDirection: "row", width: 100 }}>
                <TouchableOpacity
                  style={[
                    styles.btn,
                    {
                      backgroundColor: theme.confirmButtonBackgroundColor,
                      borderColor: theme.confirmBorderColor,
                    },
                  ]}
                  onPress={onConfirm}
                >
                  <Text
                    style={[
                      styles.text,
                      { color: theme.confirmButtonTextColor },
                    ]}
                  >
                    {translation("g.ok")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </BlurView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  blur: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "80%",
    paddingTop: 40,
    paddingHorizontal: 30,
    paddingBottom: 20,
    borderRadius: 24,
    outlineStyle: "solid",
    outlineWidth: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 20,
    fontSize: 14,
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 20,
  },
  btn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 24,
    alignItems: "center",
    borderWidth: 1,
  },
  text: {
    fontFamily: Colors.primaryFontBold,
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  eyeButton: {
    position: "absolute",
    right: -25,
    height: "100%",
    justifyContent: "center",
  },
  inputPass: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingRight: 45,
    paddingVertical: 10,
    fontSize: 14,
  },
  errorText: {
    color: "#E53935",
    fontSize: 13,
    marginBottom: 10,
    textAlign: "left",
  },
  modelContainer: {
    width: "80%",
    paddingTop: 50,
    paddingLeft: 50,
    paddingRight: 50,
    paddingBottom: 20,
    borderRadius: 24,
    outlineStyle: "solid",
    outlineWidth: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  doneCricle: {
    width: width * 0.25,
    height: width * 0.25,
    borderRadius: (width * 0.25) / 2,
    position: "absolute",
    top: -60,
    left: "50%",
    borderWidth: 5,
    justifyContent: "center",
    alignItems: "center",
  },
});
