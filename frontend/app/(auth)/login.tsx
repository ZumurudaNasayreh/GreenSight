import { useContext, useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { UserContext } from "../../services/auth/auth";
import { useTranslation } from "react-i18next";
import { translation } from "../../services/translateService";
import { Colors } from "../../constants/Colors";
import { SafeAreaView } from "react-native-safe-area-context";
import Loading from "../../components/loading";
import { ThemeContext } from "../../services/theme/theme";

const { width, height } = Dimensions.get("window");

export default function LoginScreen() {
  const router = useRouter();
  const userCtx = useContext(UserContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (userCtx && email && password) {
      setLoading(true);
      const data = await userCtx.login(email, password);

      if (data) {
        setLoading(false);
        router.replace("/(dashboard)/main");
      }
      setLoading(false);
      return;
    }
  };

  const handleForgetPassword = async () => {
    router.replace("/forgetPassword");
  };

  const handleRegister = async () => {
    router.replace("/regester");
  };

  if (userCtx.user == null) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.backgroundColor }]}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.container}>
            <Text style={[styles.welcome, { color: theme.primaryColor }]}>
              {translation("g.welcome")}
            </Text>
            <Text style={[styles.subtitle, { color: theme.primaryColor }]}>
              {translation("login.login_form")}
            </Text>

            <View style={[styles.inputContainer, { marginTop: height * 0.02 }]}>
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
                onChangeText={setEmail}
                keyboardType="email-address"
                onFocus={() => setIsEmailFocused(true)}
                onBlur={() => setIsEmailFocused(false)}
                textAlign={isRTL ? "right" : "left"}
              />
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

            <View style={[styles.inputContainer, { marginTop: height * 0.02 }]}>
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

            <View
              style={{
                width: "100%",
                alignItems: isRTL ? "flex-start" : "flex-end",
              }}
            >
              <TouchableOpacity onPress={handleForgetPassword}>
                <Text
                  style={[styles.forgetPassword, { color: theme.primaryColor }]}
                >
                  {translation("login.forget_password")}
                </Text>
              </TouchableOpacity>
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
                onPress={handleLogin}
                style={{ width: "100%", alignItems: "center" }}
              >
                <Text style={[styles.btnText, { color: theme.btnTextColor }]}>
                  {translation("login.login")}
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

            <View style={styles.socialContainer}>
              <Image
                source={
                  colorScheme == "light"
                    ? require("../../assets/auth/Frame_9.png")
                    : require("../../assets/auth/Frame_9_dark.png")
                }
              />
            </View>

            <Text style={[styles.registerText, { color: theme.primaryColor }]}>
              {translation("login.no_account")}{" "}
              <Text
                onPress={handleRegister}
                style={[styles.registerLink, { color: theme.primaryColor }]}
              >
                {translation("login.register_here")}
              </Text>
            </Text>
          </View>
        </ScrollView>
        <Loading text={"GreenSight"} visible={loading} />
      </SafeAreaView>
    );
  }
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
    paddingVertical: height * 0.05,
    minHeight: height - 60,
  },
  welcome: {
    fontFamily: Colors.primaryFontBold,
    fontSize: width * 0.16,
    color: Colors.primaryColor,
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
    marginLeft: 10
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
