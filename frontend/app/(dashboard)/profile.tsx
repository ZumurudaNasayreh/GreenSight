import { useContext, useEffect, useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Pressable,
  Alert,
  Switch,
} from "react-native";
import { useRouter } from "expo-router";
import { UserContext } from "../../services/auth/auth";
import { useTranslation } from "react-i18next";
import { changeLan, translation } from "../../services/translateService";
import * as ImagePicker from "expo-image-picker";
import { Colors } from "../../constants/Colors";
import Spacer from "../../components/Spacer";
import { LinearGradient } from "expo-linear-gradient";
import ConfirmModal from "../../components/ConfirmModal";
import { SafeAreaView } from "react-native-safe-area-context";
import Loading from "../../components/loading";
import { ThemeContext } from "../../services/theme/theme";
import { ToastMessages } from "../../services/ToastService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DropList from "../../components/dropList";
import i18next from "../../services/translateService";

const { width, height } = Dimensions.get("window");

export default function Profile() {
  const { colorScheme, toggleTheme, active } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;

  const router = useRouter();
  const userCtx: any = useContext(UserContext);
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";

  // state
  const [image, setImage] = useState("");
  const [userName, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isActive, setIsActive] = useState(active);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showErrorModel, setShowErrorModel] = useState(false);
  const [imageChanged, setImageChanged] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [error, setError] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [initialData, setInitialData] = useState({
    userName: "",
    email: "",
    image: "",
  });

  const kind = [
    { label: translation("langoues.ar"), value: "ar" },
    { label: translation("langoues.en"), value: "en" },
    { label: translation("langoues.sp"), value: "sp" },
  ];

  const [kindValue, setKindValue] = useState(i18next.language);

  const [kindOpen, setKindOpen] = useState(false);

  // console.log(i18next.language);

  // fill data from context
  useEffect(() => {
    if (userCtx?.user) {
      const u = userCtx.user;
      setUsername(u.userName);
      setEmail(u.email ?? "");
      setIsActive(Boolean(active));
      setImage(u.image ?? "");
      setInitialData({
        userName: u.userName,
        email: u.email,
        image: u.image ?? "",
      });
    }
  }, [userCtx?.user]);

  useEffect(() => {
    const hasChanges =
      userName !== initialData.userName ||
      email !== initialData.email ||
      image !== initialData.image ||
      (newPassword.length > 0 &&
        confirmPassword.length > 0 &&
        newPassword.length === confirmPassword.length);

    setSaving(hasChanges);
  }, [userName, email, newPassword, confirmPassword, initialData, image]);

  // pick image
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(translation("g.permission_needed"));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImage(result.assets[0].uri);
      setImageChanged(true);
    }
  };

  const toggleHandler = async () => {
    setLoading(true);
    setIsActive((prev) => !prev);
    await toggleTheme();
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  // update profile
  const handleUpdateProfile = async () => {
    setShowModal(false);
    setLoading(true);
    const form = new FormData();
    if (userName !== initialData.userName) form.append("userName", userName);
    if (email !== initialData.email) form.append("email", email);
    if (image !== initialData.image) {
      if (!image) {
        form.append("removeImg", "true");
      } else {
        const fileType = image.endsWith(".png") ? "image/png" : "image/jpeg";

        form.append("img", {
          uri: image,
          type: fileType,
          name: image.split("/").pop(),
        } as any);
      }
    }
    if (newPassword.length > 0) {
      if (newPassword !== confirmPassword) {
        ToastMessages.error(translation("errors.password_not_match"));
        setLoading(false);
        return;
      } else if (newPassword.length < 6) {
        ToastMessages.error(translation("errors.password_length"));
        setLoading(false);
        return;
      } else {
        form.append("password", newPassword);
      }
    }
    console.log(form);

    const data = await userCtx.updateSetting(form);
    if (!data.success) {
      if (data.error === "LOGOUT_REQUIRED") {
        ToastMessages.error(translation("errors.logout_required"));
        setLoading(false);
        setShowErrorModel(true);
        return;
      }
      if (data.error === "EMAIL_EXISTS") {
        ToastMessages.error(translation("errors.email_exists"));
        setLoading(false);
        return;
      }
      ToastMessages.error(translation("errors.server_error"));
      setLoading(false);
      return;
    }
    ToastMessages.success(translation("profile.update_profile"));
    setInitialData({
      userName,
      email,
      image,
    });
    userCtx.updateUser({
      userName,
      email,
      image,
    });
    setEditProfile(false);
    await AsyncStorage.setItem("editMode", "false");
    setSaving(false);
    setLoading(false);
  };

  const handleLogout = async () => {
    setLoading(true);
    const data = await userCtx.logout(userCtx.token, userCtx.refreshToken);
    if (data) {
      router.replace("/login");
    }
    setLoading(false);
  };

  const handleEditProfile = async () => {
    setShowEditModal(true);
  };

  const handleCheckPassword = async (password) => {
    setLoading(true);
    const data = await userCtx.checkPassword(password);
    if (data.error === "LOGOUT_REQUIRED") {
      setLoading(false);
      setShowErrorModel(true);
      ToastMessages.error(translation("errors.logout_required"));
      return;
    }
    if (data.error === "SERVER_ERROR") {
      setLoading(false);
      return;
    }
    if (!data.success) {
      setError(translation("g.wrong_password"));
      setLoading(false);
      return;
    }
    ToastMessages.success(translation("g.verified_successfully"));
    setEditProfile(true);
    await AsyncStorage.setItem("editMode", "true");
    setShowEditModal(false);
    setLoading(false);
  };

  const handleRemoveImage = () => {
    setImage("");
    setImageChanged(true);
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.backgroundColor }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        style={[{ flex: 1, backgroundColor: theme.primaryBackgroundColor }]}
      >
        <View
          style={[
            styles.header,
            {
              backgroundColor: theme.primaryBackgroundColor,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <Text
            style={[
              styles.title,
              { fontSize: 28 },
              colorScheme === "dark" && { color: "#8DD29B" },
            ]}
          >
            {translation("g.edit_my_profile")}
          </Text>
          <Pressable onPress={handleLogout}>
            <Image
              source={
                isRTL
                  ? require("../../assets/profile/logOut_ar.png")
                  : require("../../assets/profile/logOut_en.png")
              }
              style={[
                styles.logOutImage,
                {
                  backgroundColor: theme.logOutBackground,
                  tintColor: theme.logOutIcon,
                  [isRTL ? "left" : "right"]: width * -0.2,
                },
              ]}
            />
          </Pressable>
        </View>

        <View
          style={[
            styles.container,
            { backgroundColor: theme.secondaryBackgroundColor },
          ]}
        >
          <View style={styles.profileWrapper}>
            <View style={styles.cricle}>
              <Image
                source={
                  image
                    ? { uri: image }
                    : require("../../assets/profile/profile_photo.png")
                }
                style={styles.image}
              />
              <TouchableOpacity onPress={pickImage} style={styles.cameraButton}>
                {editProfile && (
                  <Image
                    source={
                      colorScheme === "dark"
                        ? require("../../assets/profile/icon_cam_dark.png")
                        : require("../../assets/profile/icon_cam.png")
                    }
                  />
                )}
              </TouchableOpacity>
              {!editProfile && (
                <Pressable onPress={handleEditProfile}>
                  <Image
                    source={
                      isRTL
                        ? require("../../assets/profile/edit_user_profile_ar.png")
                        : require("../../assets/profile/edit_user_profile_en.png")
                    }
                    style={[
                      styles.editProfileImage,
                      {
                        tintColor: theme.logOutIcon,
                        [isRTL ? "left" : "right"]: width * -0.4,
                      },
                    ]}
                    resizeMode="contain"
                  />
                </Pressable>
              )}
            </View>
            {editProfile && image && (
              <TouchableOpacity onPress={handleRemoveImage}>
                <Text style={{ color: "red", marginTop: 8 }}>
                  {translation("g.remove_image")}
                </Text>
              </TouchableOpacity>
            )}

            <Text style={[styles.userName, { color: theme.primaryColor }]}>
              {userName || translation("g.user")}
            </Text>
          </View>

          <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>
            {translation("g.account_settings")}
          </Text>

          <Spacer height={30} />

          <View style={styles.inputContainer}>
            {/* inputs */}
            <View
              style={{ width: "100%", alignItems: "center" }}
              pointerEvents={editProfile ? "auto" : "none"}
            >
              <Text style={[styles.label, { color: theme.primaryColor }]}>
                {translation("g.user_name")}
              </Text>
              <Spacer height={10} />
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.inputBackgroundColor,
                    color: theme.nameText,
                    borderColor: theme.outlineColor,
                  },
                ]}
                value={userName}
                onChangeText={setUsername}
                textAlign={isRTL ? "right" : "left"}
              />
              <Spacer height={10} />
              <Text style={[styles.label, { color: theme.primaryColor }]}>
                {translation("g.email")}
              </Text>
              <Spacer height={10} />
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.inputBackgroundColor,
                    color: theme.nameText,
                    borderColor: theme.outlineColor,
                  },
                ]}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                textAlign={isRTL ? "right" : "left"}
              />
              <Spacer height={10} />
              {editProfile && (
                <>
                  <Text style={[styles.label, { color: theme.primaryColor }]}>
                    {translation("g.new_password")}
                  </Text>
                  <Spacer height={10} />
                  <View style={styles.passwordRow}>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.nameText,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry={!showNewPassword}
                      textAlign={isRTL ? "right" : "left"}
                    />
                    <TouchableOpacity
                      onPress={() => setShowNewPassword((prev) => !prev)}
                      style={styles.eyeButton}
                    >
                      <Text style={{ fontSize: 18 }}>
                        {showNewPassword ? (
                          <Image
                            source={require("../../assets/profile/show_password.png")}
                            resizeMode="contain"
                            style={{ tintColor: theme.primaryColor }}
                          />
                        ) : (
                          <Image
                            source={require("../../assets/profile/no_show_password.png")}
                            style={{ tintColor: theme.primaryColor }}
                            resizeMode="contain"
                          />
                        )}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <Spacer height={10} />
                  <Text style={[styles.label, { color: theme.primaryColor }]}>
                    {translation("g.confirm_new_password")}
                  </Text>
                  <Spacer height={10} />
                  <View style={styles.passwordRow}>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.nameText,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showConfirmPassword}
                      textAlign={isRTL ? "right" : "left"}
                    />
                    <TouchableOpacity
                      onPress={() => setShowConfirmPassword((prev) => !prev)}
                      style={styles.eyeButton}
                    >
                      <Text style={{ fontSize: 18 }}>
                        {showConfirmPassword ? (
                          <Image
                            source={require("../../assets/profile/show_password.png")}
                            resizeMode="contain"
                            style={{ tintColor: theme.primaryColor }}
                          />
                        ) : (
                          <Image
                            source={require("../../assets/profile/no_show_password.png")}
                            style={{ tintColor: theme.primaryColor }}
                            resizeMode="contain"
                          />
                        )}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>

            <Spacer height={30} />

            <View
              style={[
                styles.toggleRow,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <Text style={[styles.toggleLabel, { color: theme.primaryColor }]}>
                {translation("g.dark_theme")}
              </Text>
              <Switch
                value={isActive}
                onValueChange={toggleHandler}
                disabled={loading}
                trackColor={{
                  false: "gray",
                  true: theme.primaryColor,
                }}
                thumbColor="#fff"
                style={{
                  transform: [{ scaleX: isRTL ? -1 : 1 }],
                }}
              />
            </View>

            <Spacer height={40} />
            <DropList
              items={kind}
              value={kindValue}
              setValue={setKindValue}
              open={kindOpen}
              setOpen={setKindOpen}
              theme={theme}
              Colors={Colors}
              onChange={(lang) => {
                changeLan(lang);
              }}
            />
            <Spacer height={40} />

            <View style={styles.button}>
              <LinearGradient
                colors={[
                  theme.linearGradientColorOne,
                  theme.linearGradientColorTwo,
                ]}
                style={{ borderRadius: 16, opacity: !saving ? 0.5 : 1 }}
              >
                <TouchableOpacity
                  onPress={!saving ? null : () => setShowModal(true)}
                  disabled={!saving}
                >
                  <Text style={[styles.btn, { color: theme.btnTextColor }]}>
                    {saving
                      ? translation("g.save")
                      : translation("g.update_profile")}
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </View>
      </ScrollView>
      <ConfirmModal
        visible={showEditModal}
        message={translation("profile.edit_profile")}
        isEdit={true}
        errorMessage={error}
        onConfirm={(password) => {
          handleCheckPassword(password);
        }}
        onCancel={() => setShowEditModal(false)}
      />
      <ConfirmModal
        visible={showModal}
        message={translation("g.sure", {
          Action: translation("g.update_profile"),
        })}
        onCancel={() => setShowModal(false)}
        onConfirm={handleUpdateProfile}
      />
      <ConfirmModal
        visible={showErrorModel}
        isLogout={true}
        onConfirm={handleLogout}
      />
      <Loading text="GreenSight" visible={loading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    justifyContent: "center",
    alignItems: "center",
    height: 160,
    bottom: 20,
    width: width,
    position: "relative",
    // gap: 50
  },
  title: {
    color: "white",
    fontFamily: "PlayfairDisplay-Bold",
  },
  container: {
    flex: 1,
    alignItems: "center",
    padding: 20,
    borderTopRightRadius: 70,
    borderTopLeftRadius: 70,
    paddingBottom: 200,
  },
  profileWrapper: {
    alignItems: "center",
    marginTop: -70,
  },
  userName: {
    fontFamily: Colors.primaryFontBold,
    fontSize: 22,
    marginTop: 10,
  },
  sectionTitle: {
    fontFamily: Colors.primaryFontBold,
    fontSize: 20,
    marginTop: 10,
  },
  cricle: {
    width: 146,
    height: 146,
    borderRadius: 73,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: 146,
    height: 146,
    borderRadius: 73,
    borderWidth: 2,
    borderColor: "white",
  },
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    padding: 6,
  },
  inputContainer: {
    width: "100%",
    alignItems: "center",
  },
  input: {
    width: "90%",
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 2,
  },
  toggleRow: {
    width: "90%",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleLabel: {
    fontFamily: Colors.primaryFontBold,
  },
  btn: {
    textAlign: "center",
    paddingVertical: 12,
    paddingHorizontal: 30,
    fontWeight: "bold",
  },
  button: {
    alignItems: "center",
  },
  logOutImage: {
    width: 45,
    height: 35,
    borderRadius: 10,
    // borderWidth: 2,
    position: "absolute",
    top: -15,
    // borderColor: "transparent",
  },
  editProfileImage: {
    width: 35,
    height: 35,
    position: "absolute",
    top: height * -0.08,
    borderColor: "transparent",
  },
  eyeButton: {
    position: "absolute",
    right: -25,
    height: "100%",
    justifyContent: "center",
  },
  label: {
    textTransform: "lowercase",
    fontFamily: Colors.primaryFontBold,
    textAlign: "center",
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
});
