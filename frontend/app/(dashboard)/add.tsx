import {
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
import { router } from "expo-router";
import Spacer from "../../components/Spacer";
import DropList from "../../components/dropList";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { UserContext } from "../../services/auth/auth";
import { ThemeContext } from "../../services/theme/theme";
import { addItems } from "../../services/items/itemsService";
import { ToastMessages } from "../../services/ToastService";
import Loading from "../../components/loading";
import { useTranslation } from "react-i18next";

const add = () => {
  const { refreshToken, token } = useContext(UserContext);
  const insets = useSafeAreaInsets();
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const [loading, setLoading] = useState(false);
  const [kindOpen, setKindOpen] = useState(false);
  const [fertilizerCatOpen, setFertilizerCatOpen] = useState(false);
  const [plantCatOpen, setPlantCatOpen] = useState(false);
  const [fertilizersName, setFertilizersName] = useState("");
  const [isFertilizersNameFocused, setIsFertilizersNameFocused] =
    useState(false);
  const [chemicalFormula, setChemicalFormula] = useState("");
  const [isChemicalFormulaFocused, setIsChemicalFormulaFocused] =
    useState(false);
  const [approximateProportions, setApproximateProportions] = useState("");
  const [isApproximateProportionsFocused, setIsApproximateProportionsFocused] =
    useState(false);
  const [solubility, setSolubility] = useState("");
  const [isSolubilityFocused, setIsSolubilityFocused] = useState(false);
  const [symptoms, setSymptoms] = useState("");
  const [isSymptomsFocused, setIsSymptomsFocused] = useState(false);
  const [indications, setIndications] = useState("");
  const [isIndicationsFocused, setIsIndicationsFocused] = useState(false);
  const [commonForm, setCommonForm] = useState("");
  const [isCommonFormFocused, setIsCommonFormFocused] = useState(false);
  const [application, setApplication] = useState("");
  const [isApplicationFocused, setIsApplicationFocused] = useState(false);
  const [plantName, setPlantName] = useState("");
  const [isPlantNameFocused, setIsPlantNameFocused] = useState(false);
  const [age, setAge] = useState("");
  const [isAgeFocused, setIsAgeFocused] = useState(false);
  const [climate, setClimate] = useState("");
  const [isClimateFocused, setIsClimateFocused] = useState(false);
  const [substrate, setSubstrate] = useState("");
  const [isSubstrateFocused, setIsSubstrateFocused] = useState(false);
  const [temperatures, setTemperatures] = useState("");
  const [isTemperaturesFocused, setIsTemperaturesFocused] = useState(false);
  const [productionTime, setProductionTime] = useState("");
  const [isProductionTimeFocused, setIsProductionTimeFocused] = useState(false);
  const [humidity, setHumidity] = useState("");
  const [isHumidityFocused, setIsHumidityFocused] = useState(false);
  const [profit, setProfit] = useState("");
  const [isProfitFocused, setIsProfitFocused] = useState(false);

  const [image, setImage] = useState<string | null>(null);

  const [kind, setKind] = useState([
    { label: "Fertilizer", value: "fertilizer" },
    { label: "Plant", value: "plant" },
  ]);
  const [fertilizerCatagory, setFertilizerCatagory] = useState([
    { label: "Nitrogen Fertilizers", value: "nitrogen_fertilizers" },
    { label: "Micrinurent Fertilizers", value: "micrinurent_fertilizers" },
    { label: "Potassium Fertilizers", value: "potassium_fertilizers" },
    { label: "Phoshate Fertilizers", value: "phoshate_fertilizers" },
  ]);
  const [plantCatagory, setPlantCatagory] = useState([
    { label: "Fungi", value: "fungi" },
    { label: "Herbaceous", value: "herbaceous" },
    { label: "Trees", value: "trees" },
    { label: "Shrubs", value: "shrubs" },
  ]);

  const [kindValue, setKindValue] = useState(kind[0].value);
  const [fertilizerCatagoryValue, setFertilizerCatagoryValue] = useState(
    fertilizerCatagory[0].value
  );
  const [plantCatagoryValue, setPlantCatagoryValue] = useState(
    plantCatagory[0].value
  );

  const handleUpload = async () => {
    setLoading(true);
    if (!image) {
      ToastMessages.info(translation("add.img_required"));
      setLoading(false);
      return;
    }
    const form = new FormData();
    if (kindValue == "fertilizer") {
      if (
        !fertilizersName ||
        !chemicalFormula ||
        !approximateProportions ||
        !commonForm ||
        !indications ||
        !application ||
        !symptoms ||
        (fertilizerCatagoryValue !== "micrinurent_fertilizers" && !solubility)
      ) {
        ToastMessages.info(translation("add.data_required"));
        setLoading(false);
        return;
      }
      form.append("type", kindValue);
      form.append("name", fertilizersName);
      form.append("catagory", fertilizerCatagoryValue);
      form.append("chemical_formula", chemicalFormula);
      form.append("approximate_proportions", approximateProportions);
      form.append("solubility", solubility);
      form.append("common_form", commonForm);
      form.append("indications", indications);
      form.append("application", application);
      form.append("symptoms", symptoms);
    } else {
      if (
        !plantName ||
        !age ||
        !climate ||
        !substrate ||
        !temperatures ||
        !productionTime ||
        !humidity ||
        !profit
      ) {
        ToastMessages.info(translation("add.data_required"));
        setLoading(false);
        return;
      }
      form.append("type", kindValue);
      form.append("name", plantName);
      form.append("catagory", plantCatagoryValue);
      form.append("age", age);
      form.append("climate", climate);
      form.append("substrate", substrate);
      form.append("temperatures", temperatures);
      form.append("productionTime", productionTime);
      form.append("humidity", humidity);
      form.append("profit", profit);
    }
    const fileType = image.endsWith(".png") ? "image/png" : "image/jpeg";

    form.append("img", {
      uri: image,
      type: fileType,
      name: image.split("/").pop(),
    } as any);

    const data = await addItems(token, refreshToken, form);

    if (!data.success && data.error === "LOGOUT_REQUIRED") {
      ToastMessages.error(translation("errors.logout_required"));
      setLoading(false);
      return;
    }

    if (!data.success) {
      ToastMessages.error(translation("errors.server_error"));
      setLoading(false);
      return;
    }

    if (kindValue == "fertilizer") {
      setFertilizersName("");
      setChemicalFormula("");
      setApproximateProportions("");
      setSolubility("");
      setCommonForm("");
      setIndications("");
      setApplication("");
      setSymptoms("");
    } else {
      setPlantName("");
      setAge("");
      setClimate("");
      setSubstrate("");
      setTemperatures("");
      setProductionTime("");
      setHumidity("");
      setProfit("");
    }
    setImage(null);

    setLoading(false);
    ToastMessages.success(translation("add.add_success"));
  };

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      ToastMessages.error(translation("g.permission_needed"));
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
    <>
      <SafeAreaView
        style={[
          styles.safeArea,
          {
            paddingBottom: insets.bottom,
            paddingTop: insets.top,
            backgroundColor: theme.secondaryBackgroundColor,
          },
        ]}
      >
        <View style={{ alignItems: "center" }}>
          {kindValue == "fertilizer" ? (
            <Image
              source={require("../../assets/add/fertilizer.png")}
              style={{ borderRadius: 28, height: 140, width: width - 50 }}
            />
          ) : (
            <Image
              source={require("../../assets/add/plant.png")}
              style={{ borderRadius: 28, height: 140, width: width - 50 }}
            />
          )}
        </View>
        <Spacer height={20} />
        <View
          style={[styles.line, { backgroundColor: theme.lineBackgroundColor }]}
        ></View>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          style={{ flex: 1 }}
        >
          <View style={{ padding: 20, alignItems: "center" }}>
            <View style={{ zIndex: 1000, width: 300 }}>
              <DropList
                items={kind}
                value={kindValue}
                setValue={setKindValue}
                open={kindOpen}
                setOpen={setKindOpen}
                theme={theme}
                Colors={Colors}
              />
            </View>
            <Spacer height={20} />
            {kindValue == "fertilizer" ? (
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  width: width,
                }}
              >
                <Text
                  style={{
                    fontSize: width * 0.09,
                    color: theme.primaryColor,
                    fontFamily: Colors.primaryFontBold,
                  }}
                >
                  {translation("add.new_fertilizer")}
                </Text>
                <Spacer height={10} />
                <View style={{ width: "75%" }}>
                  <Text
                    style={{
                      fontSize: width * 0.04,
                      color: theme.primaryColor,
                      fontFamily: Colors.primaryFontBold,
                      marginBottom: height * 0.01,
                      textAlign: isRTL ? "right" : "left",
                    }}
                  >
                    {translation("add.fertilizer_essentials")}
                  </Text>
                  <View style={{ zIndex: 1000 }}>
                    <DropList
                      items={fertilizerCatagory}
                      value={fertilizerCatagoryValue}
                      setValue={setFertilizerCatagoryValue}
                      open={fertilizerCatOpen}
                      setOpen={setFertilizerCatOpen}
                      theme={theme}
                      Colors={Colors}
                    />
                  </View>
                  <View
                    pointerEvents={
                      kindOpen || fertilizerCatOpen || plantCatOpen
                        ? "none"
                        : "auto"
                    }
                  >
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isFertilizersNameFocused
                          ? ""
                          : translation("add.fertilizer_name")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={fertilizersName}
                      onChangeText={setFertilizersName}
                      multiline={true}
                      onFocus={() => setIsFertilizersNameFocused(true)}
                      onBlur={() => setIsFertilizersNameFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isChemicalFormulaFocused
                          ? ""
                          : translation("add.chemical_formula")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={chemicalFormula}
                      onChangeText={setChemicalFormula}
                      multiline={true}
                      onFocus={() => setIsChemicalFormulaFocused(true)}
                      onBlur={() => setIsChemicalFormulaFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isApproximateProportionsFocused
                          ? ""
                          : translation("add.approximate_proportions")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={approximateProportions}
                      onChangeText={setApproximateProportions}
                      multiline={true}
                      onFocus={() => setIsApproximateProportionsFocused(true)}
                      onBlur={() => setIsApproximateProportionsFocused(false)}
                    />
                    {fertilizerCatagoryValue != "micrinurent_fertilizers" && (
                      <TextInput
                        style={[
                          styles.input,
                          {
                            backgroundColor: theme.inputBackgroundColor,
                            color: theme.inputTextColor,
                            borderColor: theme.outlineColor,
                          },
                        ]}
                        placeholder={
                          isSolubilityFocused
                            ? ""
                            : translation("add.solubility")
                        }
                        placeholderTextColor={theme.inputTextColor}
                        value={solubility}
                        onChangeText={setSolubility}
                        multiline={true}
                        onFocus={() => setIsSolubilityFocused(true)}
                        onBlur={() => setIsSolubilityFocused(false)}
                      />
                    )}
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isSymptomsFocused ? "" : translation("add.symptoms")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={symptoms}
                      onChangeText={setSymptoms}
                      multiline={true}
                      onFocus={() => setIsSymptomsFocused(true)}
                      onBlur={() => setIsSymptomsFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isCommonFormFocused
                          ? ""
                          : translation("add.common_form")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={commonForm}
                      onChangeText={setCommonForm}
                      multiline={true}
                      onFocus={() => setIsCommonFormFocused(true)}
                      onBlur={() => setIsCommonFormFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isIndicationsFocused
                          ? ""
                          : translation("add.indications")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={indications}
                      onChangeText={setIndications}
                      multiline={true}
                      onFocus={() => setIsIndicationsFocused(true)}
                      onBlur={() => setIsIndicationsFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isApplicationFocused
                          ? ""
                          : translation("add.application")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={application}
                      onChangeText={setApplication}
                      multiline={true}
                      onFocus={() => setIsApplicationFocused(true)}
                      onBlur={() => setIsApplicationFocused(false)}
                    />
                  </View>
                </View>
              </View>
            ) : (
              <View style={{ justifyContent: "center", alignItems: "center" }}>
                <Text
                  style={{
                    fontSize: width * 0.08,
                    color: theme.primaryColor,
                    fontFamily: Colors.primaryFontBold,
                  }}
                >
                  {translation("add.new_plant")}
                </Text>
                <Spacer height={10} />
                <View style={{ width: "75%" }}>
                  <Text
                    style={{
                      fontSize: width * 0.04,
                      color: theme.primaryColor,
                      fontFamily: Colors.primaryFontBold,
                      marginBottom: height * 0.01,
                    }}
                  >
                    {translation("add.plant_essentials")}
                  </Text>
                  <View style={{ zIndex: 1000 }}>
                    <DropList
                      items={plantCatagory}
                      value={plantCatagoryValue}
                      setValue={setPlantCatagoryValue}
                      open={plantCatOpen}
                      setOpen={setPlantCatOpen}
                      theme={theme}
                      Colors={Colors}
                    />
                  </View>
                  <View
                    pointerEvents={
                      kindOpen || fertilizerCatOpen || plantCatOpen
                        ? "none"
                        : "auto"
                    }
                  >
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isPlantNameFocused ? "" : translation("add.plant_name")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={plantName}
                      onChangeText={setPlantName}
                      multiline={true}
                      onFocus={() => setIsPlantNameFocused(true)}
                      onBlur={() => setIsPlantNameFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={isAgeFocused ? "" : translation("add.age")}
                      placeholderTextColor={theme.inputTextColor}
                      value={age}
                      onChangeText={setAge}
                      multiline={true}
                      onFocus={() => setIsAgeFocused(true)}
                      onBlur={() => setIsAgeFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isClimateFocused ? "" : translation("add.climate")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={climate}
                      onChangeText={setClimate}
                      multiline={true}
                      onFocus={() => setIsClimateFocused(true)}
                      onBlur={() => setIsClimateFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isSubstrateFocused ? "" : translation("add.substrate")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={substrate}
                      onChangeText={setSubstrate}
                      multiline={true}
                      onFocus={() => setIsSubstrateFocused(true)}
                      onBlur={() => setIsSubstrateFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isTemperaturesFocused
                          ? ""
                          : translation("add.temperatures")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={temperatures}
                      onChangeText={setTemperatures}
                      multiline={true}
                      onFocus={() => setIsTemperaturesFocused(true)}
                      onBlur={() => setIsTemperaturesFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isProductionTimeFocused
                          ? ""
                          : translation("add.production_time")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={productionTime}
                      onChangeText={setProductionTime}
                      multiline={true}
                      onFocus={() => setIsProductionTimeFocused(true)}
                      onBlur={() => setIsProductionTimeFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isHumidityFocused ? "" : translation("add.humidity")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={humidity}
                      onChangeText={setHumidity}
                      multiline={true}
                      onFocus={() => setIsHumidityFocused(true)}
                      onBlur={() => setIsHumidityFocused(false)}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBackgroundColor,
                          color: theme.inputTextColor,
                          borderColor: theme.outlineColor,
                        },
                      ]}
                      placeholder={
                        isProfitFocused ? "" : translation("add.profit")
                      }
                      placeholderTextColor={theme.inputTextColor}
                      value={profit}
                      onChangeText={setProfit}
                      multiline={true}
                      onFocus={() => setIsProfitFocused(true)}
                      onBlur={() => setIsProfitFocused(false)}
                    />
                  </View>
                </View>
              </View>
            )}
            <View
              style={{
                alignSelf: "flex-start",
                paddingLeft: width * 0.1,
                paddingTop: height * 0.04,
                width: width - width * 0.16,
                marginBottom: height * 0.1,
              }}
            >
              <Text
                style={{
                  color: theme.primaryColor,
                  fontFamily: Colors.primaryFontBold,
                  fontSize: width * 0.05,
                  paddingBottom: height * 0.01,
                  textAlign: isRTL? "right": "left",
                }}
              >
                {translation("add.media")}
              </Text>
              <View style={styles.image}>
                <Image
                  source={
                    image
                      ? { uri: image }
                      : colorScheme === "light"
                      ? require("../../assets/add/img.png")
                      : require("../../assets/add/img_dark.png")
                  }
                  style={{ width: 200, height: 200 }}
                  resizeMode="contain"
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
                  onPress={pickImage}
                  style={{ width: "100%", alignItems: "center" }}
                >
                  <Text style={[styles.btnText, { color: theme.btnTextColor }]}>
                    {image
                      ? translation("add.change_image")
                      : translation("add.upload_image")}
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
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
                onPress={handleUpload}
                style={{ width: "100%", alignItems: "center" }}
              >
                <Text style={[styles.btnText, { color: theme.btnTextColor }]}>
                  {kindValue == "fertilizer"
                    ? translation("add.add_fertilizer")
                    : translation("add.add_plant")}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </ScrollView>
      </SafeAreaView>
      <Loading text={"GreenSight"} visible={loading} />
    </>
  );
};

export default add;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  back: {
    color: Colors.primaryColor,
    fontFamily: Colors.primaryFontBold,
    fontSize: 20,
    marginBottom: 10,
  },
  line: {
    width: width,
    height: 3,
  },
  dropList: {
    paddingVertical: height * 0.018,
    paddingHorizontal: width * 0.05,
    fontSize: width * 0.045,
    fontWeight: "600",
    borderColor: "transparent",
  },
  dropListItems: {
    textAlign: "center",
    paddingHorizontal: width * 0.05,
    fontSize: width * 0.045,
    fontWeight: "600",
    borderColor: "transparent",
  },
  input: {
    borderRadius: 10,
    paddingVertical: height * 0.015,
    paddingHorizontal: width * 0.03,
    fontSize: width * 0.045,
    fontWeight: "600",
    marginTop: 10,
    borderWidth: 2,
  },
  image: {
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: height * 0.2,
    marginBottom: height * 0.1,
    paddingTop: height * 0.1,
  },
  button: {
    width: "100%",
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
