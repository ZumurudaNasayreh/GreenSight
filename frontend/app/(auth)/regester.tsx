import React, { useContext, useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { UserContext } from "../../services/auth/auth";
import { useTranslation } from "react-i18next";
import { translation } from "../../services/translateService";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "../../constants/Colors";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { ToastMessages } from "../../services/ToastService";
import Loading from "../../components/loading";
import { ThemeContext } from "../../services/theme/theme";
import Spacer from "../../components/Spacer";

const { width, height } = Dimensions.get("window");

export default function RegisterScreen() {
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const userCtx = useContext(UserContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");
  const [userName, setUserName] = useState("");
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const [isUserNameFocused, setIsUserNameFocused] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isPasswordAgainFocused, setIsPasswordAgainFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordAgain, setShowPasswordAgain] = useState(false);

  const handleLogin = () => router.replace("/login");

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleRegister = async () => {
    if (userCtx && email && password && passwordAgain && userName) {
      if (!isValidEmail(email)) {
        return;
      }
      if (password != passwordAgain) {
        ToastMessages.error(translation("register.password_not_match"));
        return;
      } else if (password.length < 6) {
        ToastMessages.error(translation("errors.password_length"));
        return;
      }
      setLoading(true);
      const data = await userCtx.register(email, password, userName);
      if (!data) {
        setLoading(false);
        return;
      }
      setLoading(false);
      router.replace("/(dashboard)/main");
    } else {
      ToastMessages.info(translation("register.missing_data"));
    }
  };

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safeArea, { backgroundColor: theme.backgroundColor }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContainer,
          { backgroundColor: theme.backgroundColor },
        ]}
      >
        <View style={styles.container}>
          <Text
            style={[
              styles.welcome,
              {
                color: theme.primaryColor,
                marginTop: height * 0.01,
              },
            ]}
          >
            {translation("register.register")}
          </Text>

          <Text
            style={[
              styles.subtitle,
              { color: theme.primaryColor, marginTop: height * 0.005 },
            ]}
          >
            {translation("register.register_form")}
          </Text>

          <View style={[styles.inputContainer, { marginTop: height * 0.005 }]}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.inputBackgroundColor,
                  color: theme.inputTextColor,
                  borderColor: theme.outlineColor,
                },
              ]}
              placeholder={isUserNameFocused ? "" : translation("g.user_name")}
              placeholderTextColor={theme.inputTextColor}
              value={userName}
              onChangeText={setUserName}
              onFocus={() => setIsUserNameFocused(true)}
              onBlur={() => setIsUserNameFocused(false)}
              textAlign={isRTL ? "right" : "left"}
            />
            <Image
              source={require("../../assets/auth/userName.png")}
              style={[
                styles.icon,
                {
                  height: 18,
                  width: 14,
                  tintColor: theme.inputImgColor,
                  right: isRTL ? 20 : undefined,
                  left: isRTL ? undefined : 20,
                },
              ]}
            />
          </View>

          <View style={[styles.inputContainer, { marginTop: height * 0.005 }]}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.inputBackgroundColor,
                  color: theme.inputTextColor,
                  borderColor: theme.outlineColor,
                },
              ]}
              placeholder={isEmailFocused ? "" : translation("g.email")}
              placeholderTextColor={theme.inputTextColor}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (emailError) setEmailError("");
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              onFocus={() => setIsEmailFocused(true)}
              onBlur={() => {
                setIsEmailFocused(false);
                if (email && !isValidEmail(email)) {
                  setEmailError(translation("errors.invalid_email"));
                }
              }}
              textAlign={isRTL ? "right" : "left"}
            />
            <Spacer height={height * 0.01}/>
            {emailError ? (
              <Text
                style={{
                  color: "red",
                  fontSize: 12,
                  bottom: -20,
                  marginLeft: 10,
                  textAlign: isRTL ? "right" : "left",
                  position: "absolute",
                }}
              >
                {emailError}
              </Text>
            ) : null}

            <Image
              source={require("../../assets/auth/email.png")}
              style={[
                styles.icon,
                {
                  height: 17,
                  tintColor: theme.inputImgColor,
                  right: isRTL ? 20 : undefined,
                  left: isRTL ? undefined : 20,
                },
              ]}
            />
          </View>

          <View style={[styles.inputContainer, { marginTop: height * 0.005 }]}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.inputBackgroundColor,
                  color: theme.inputTextColor,
                  borderColor: theme.outlineColor,
                },
              ]}
              placeholder={isPasswordFocused ? "" : translation("g.password")}
              placeholderTextColor={theme.inputTextColor}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              onFocus={() => setIsPasswordFocused(true)}
              onBlur={() => setIsPasswordFocused(false)}
              textAlign={isRTL ? "right" : "left"}
            />
            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              style={[
                styles.eyeButton,
                {
                  left: isRTL ? 15 : undefined,
                  right: isRTL ? undefined : 15,
                },
              ]}
            >
              <Image
                source={
                  showPassword
                    ? require("../../assets/profile/show_password.png")
                    : require("../../assets/profile/no_show_password.png")
                }
                resizeMode="contain"
                style={{
                  tintColor: theme.primaryColor,
                  width: 50,
                  height: 50,
                }}
              />
            </TouchableOpacity>
            <Image
              source={require("../../assets/auth/lockLogin.png")}
              style={[
                styles.icon,
                {
                  height: 18,
                  tintColor: theme.inputImgColor,
                  right: isRTL ? 20 : undefined,
                  left: isRTL ? undefined : 20,
                },
              ]}
            />
          </View>

          <View style={[styles.inputContainer, { marginTop: height * 0.005 }]}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.inputBackgroundColor,
                  color: theme.inputTextColor,
                  borderColor: theme.outlineColor,
                },
              ]}
              placeholder={translation("g.password_again")}
              placeholderTextColor={theme.inputTextColor}
              secureTextEntry={!showPasswordAgain}
              value={passwordAgain}
              onChangeText={setPasswordAgain}
              onFocus={() => setIsPasswordAgainFocused(true)}
              onBlur={() => setIsPasswordAgainFocused(false)}
              textAlign={isRTL ? "right" : "left"}
            />
            <TouchableOpacity
              onPress={() => setShowPasswordAgain((prev) => !prev)}
              style={[
                styles.eyeButton,
                {
                  left: isRTL ? 15 : undefined,
                  right: isRTL ? undefined : 15,
                },
              ]}
            >
              <Image
                source={
                  showPasswordAgain
                    ? require("../../assets/profile/show_password.png")
                    : require("../../assets/profile/no_show_password.png")
                }
                resizeMode="contain"
                style={{ tintColor: theme.primaryColor, width: 50, height: 50 }}
              />
            </TouchableOpacity>
            <Image
              source={require("../../assets/auth/lockLogin.png")}
              style={[
                styles.icon,
                {
                  height: 18,
                  tintColor: theme.inputImgColor,
                  right: isRTL ? 20 : undefined,
                  left: isRTL ? undefined : 20,
                },
              ]}
            />
          </View>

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
              onPress={handleRegister}
              style={{ width: "100%", alignItems: "center" }}
            >
              <Text style={styles.btnText}>
                {translation("register.register")}
              </Text>
            </TouchableOpacity>
          </LinearGradient>

          <View style={styles.orContainer}>
            <View
              style={[styles.line, { backgroundColor: theme.primaryColor }]}
            />
            <Text style={[styles.orText, { color: theme.primaryColor }]}>
              {translation("g.continue")}
            </Text>
            <View
              style={[styles.line, { backgroundColor: theme.primaryColor }]}
            />
          </View>

          <View style={[styles.socialContainer, { marginTop: height * 0.005 }]}>
            <Image
              source={
                colorScheme == "light"
                  ? require("../../assets/auth/Frame_9.png")
                  : require("../../assets/auth/Frame_9_dark.png")
              }
            />
          </View>

          <View style={{ marginTop: height * 0.005 }}>
            <Text
              style={{
                textAlign: "center",
                color: theme.primaryColor,
                fontWeight: 500,
              }}
            >
              {translation("register.have_account")}
              <Text
                onPress={handleLogin}
                style={{ fontWeight: "bold", marginBottom: insets.bottom }}
              >
                {translation("register.login_here")}
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
      <Loading text={"GreenSight"} visible={loading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: width * 0.08,
    minHeight: height - 60,
  },
  welcome: {
    fontFamily: Colors.primaryFontBold,
    fontSize: width * 0.16,
    textAlign: "center",
  },
  subtitle: {
    fontSize: width * 0.045,
    textAlign: "center",
    marginBottom: height * 0.04,
  },
  inputContainer: {
    width: "100%",
    marginBottom: height * 0.025,
  },
  input: {
    borderRadius: 50,
    paddingVertical: height * 0.018,
    paddingHorizontal: width * 0.12,
    fontSize: width * 0.045,
    fontWeight: "600",
    borderWidth: 2,
    position: "relative",
  },
  icon: {
    position: "absolute",
    top: "35%",
    width: width * 0.05,
    height: width * 0.05,
  },
  forgetPassword: {
    fontWeight: "600",
    marginBottom: height * 0.03,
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
  orContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: height * 0.03,
  },
  line: {
    flex: 1,
    height: 1,
  },
  orText: {
    marginHorizontal: 10,
    fontWeight: "600",
  },
  socialContainer: {
    alignItems: "center",
  },
  registerText: {
    textAlign: "center",
    marginTop: height * 0.02,
  },
  registerLink: {
    fontWeight: "bold",
  },
  eyeButton: {
    position: "absolute",
    height: "100%",
    justifyContent: "center",
  },
});
