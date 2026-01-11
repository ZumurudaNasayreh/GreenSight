import { router } from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../constants/Colors";
import { translation } from "../services/translateService";
import { LinearGradient } from "expo-linear-gradient";
import ConfirmModal from "./ConfirmModal";
import { UserContext } from "../services/auth/auth";
import { ThemeContext } from "../services/theme/theme";
import {
  saveItem,
  unSaveItem,
  updateCachedItem,
  deletItems,
  unDeletItem,
} from "../services/items/itemsService";
import Loading from "./loading";
import { ToastMessages } from "../services/ToastService";

const { width, height } = Dimensions.get("window");
const FERTILIZERS_KEY = "fertilizers_cache";
const PLANTS_KEY = "plants_cache";

const images = {
  nitrogen: require("../assets/items/nitrogenFertilize.png"),
  phoshate: require("../assets/items/phoshateFertilizers.png"),
  potassium: require("../assets/items/potassiumFertilize.png"),
  micrinurent: require("../assets/items/micrinurentFertilize.png"),
  mushroom: require("../assets/items/mushroom.png"),
  shrubs: require("../assets/items/shrubs.png"),
  trees: require("../assets/items/trees.png"),
  herbs: require("../assets/items/herbs.png"),
};

const Items = ({
  data,
  catagory,
  title,
  isSaveItem = false,
  isDeletedItem = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const insets = useSafeAreaInsets();
  const [showModal, setShowModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const { user, refreshToken, token } = useContext(UserContext);
  const [selectedDeleteIds, setSelecteDeletedIds] = useState([]);
  const [items, setItems] = useState(data);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setItems(data);
  }, [data]);

  const handleBack = () => {
    if (selectedItem) {
      setSelectedItem(null);
    } else if (selectedCategory) {
      setSelectedCategory(null);
      setSelecteDeletedIds([]);
    } else {
      router.replace("/main");
      setSelectedCategory(null);
    }
  };

  const handledelete = async (ids) => {
    if (!ids.length) return;

    setLoading(true);

    const itemType = items.find((item) => item.id === ids[0])?.type;

    if (!itemType) {
      setLoading(false);
      ToastMessages.error(translation("items.deleted_error"));
      return;
    }

    const data = isDeletedItem
      ? await unDeletItem(token, refreshToken, ids, itemType)
      : await deletItems(token, refreshToken, ids, itemType);

    if (data.success) {
      isDeletedItem
        ? ToastMessages.success(translation("items.un_deleted_successfully"))
        : ToastMessages.success(translation("items.deleted_successfully"));

      setItems((prev) => prev.filter((item) => !ids.includes(item.id)));
      setSelecteDeletedIds([]);
    }

    setLoading(false);
  };

  const handleSave = async (subItem) => {
    setLoading(true);
    const data = subItem.is_saved
      ? await unSaveItem(token, refreshToken, subItem.id, subItem.type, user.id)
      : await saveItem(token, refreshToken, subItem.id, subItem.type, user.id);
    if (data.success) {
      const newValue = !subItem.is_saved;

      setItems((prev) =>
        prev.map((item) =>
          item.id === subItem.id ? { ...item, is_saved: newValue } : item
        )
      );

      const key = subItem.type === "fertilizer" ? FERTILIZERS_KEY : PLANTS_KEY;

      await updateCachedItem(key, subItem.id, newValue);

      if (isSaveItem) {
        setItems((prev) => prev.filter((item) => item.id !== subItem.id));
        setSelectedItem(null);
      }
    }
    setLoading(false);
    setShowSaveModal(false);
  };

  if (selectedCategory) {
    if (selectedItem) {
      const subItem = items.find((item) => item.id === selectedItem);

      if (!subItem) {
        setSelectedItem(null);
        return null;
      }

      return (
        <>
          <View
            style={{
              justifyContent: "space-between",
              flexDirection: isRTL ? "row-reverse" : "row",
              height: 50,
            }}
          >
            <TouchableOpacity
              onPress={handleBack}
              style={{
                height: 50,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  flexDirection: isRTL ? "row-reverse" : "row",
                  alignItems: "center",
                }}
              >
                <Image
                  source={require("../assets/items/arrow.png")}
                  style={[
                    { tintColor: theme.primaryColor, bottom: 0 },
                    isRTL && { transform: [{ rotate: "180deg" }] },
                  ]}
                />
                <Text style={[styles.back, { color: theme.primaryColor }]}>
                  {subItem.name}
                </Text>
              </View>
            </TouchableOpacity>
            {!isDeletedItem && (
              <TouchableOpacity
                onPress={() => {
                  setShowSaveModal(true);
                }}
              >
                <View
                  style={{
                    width: 30,
                    height: "100%",
                    right: width * 0.02,
                    bottom: -3,
                  }}
                >
                  <Image
                    source={
                      subItem.is_saved
                        ? require("../assets/items/saveIcon.png")
                        : require("../assets/items/unSaveIcon.png")
                    }
                    style={[
                      {
                        width: "100%",
                        height: "100%",
                        tintColor: theme.primaryColor,
                      },
                      {
                        left: isRTL ? width * 0.05 : undefined,
                      },
                    ]}
                    resizeMode="contain"
                  />
                </View>
              </TouchableOpacity>
            )}
          </View>
          <View
            style={[
              styles.line,
              { backgroundColor: theme.lineBackgroundColor },
            ]}
          ></View>
          <ScrollView
            contentContainerStyle={{ paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="always"
            style={{
              flex: 1,
              backgroundColor: theme.backgroundColor,
              paddingTop: height * 0.03,
            }}
          >
            <View
              style={{
                display: "flex",
                gap: width * 0.01,
                flexDirection: isRTL ? "row-reverse" : "row",
                paddingLeft: width * 0.05,
                paddingRight: width * 0.03,
                paddingBottom: height * 0.01,
                justifyContent: "space-evenly",
              }}
            >
              <View
                style={[styles.detailsNameContainer, { width: width * 0.6 }]}
              >
                <Text
                  style={[
                    styles.detailsName,
                    { fontSize: width * 0.06, color: theme.primaryColor },
                  ]}
                >
                  {subItem.name}
                </Text>
              </View>
              <Image
                source={{ uri: subItem.img }}
                style={styles.detailsImage}
                resizeMode="cover"
              />
            </View>
            <View
              style={[
                styles.line,
                { backgroundColor: theme.lineBackgroundColor },
              ]}
            ></View>
            <View
              style={{
                paddingLeft: width * 0.05,
                paddingRight: width * 0.05,
                paddingBottom: insets.bottom + 30,
              }}
            >
              <Text
                style={[
                  styles.overViewName,
                  {
                    fontSize: width * 0.08,
                    color: theme.primaryColor,
                    textAlign: isRTL ? "right" : "left",
                  },
                ]}
              >
                {translation("items.overview")}:
              </Text>

              {subItem.type == "plant" && (
                <View style={{ marginBottom: height * 0.01 }}>
                  <Text
                    style={[
                      styles.detailsLabel,
                      {
                        color: theme.primaryColor,
                        textAlign: isRTL ? "right" : "left",
                      },
                    ]}
                  >
                    {translation("items.age")}
                  </Text>
                  <LinearGradient
                    colors={[
                      theme.linearGradientColorOne,
                      theme.linearGradientColorTwo,
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.detailsFeild}
                  >
                    <Text
                      style={[
                        styles.detailsButtonText,
                        { color: theme.valueTextColor },
                      ]}
                    >
                      {subItem.age}
                    </Text>
                  </LinearGradient>
                </View>
              )}
              <View style={{ marginBottom: height * 0.01 }}>
                <Text
                  style={[
                    styles.detailsLabel,
                    {
                      color: theme.primaryColor,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  {subItem.type === "fertilizer"
                    ? translation("items.chemical_formula")
                    : translation("items.climate")}
                </Text>
                <LinearGradient
                  colors={[
                    theme.linearGradientColorOne,
                    theme.linearGradientColorTwo,
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.detailsFeild}
                >
                  <Text
                    style={[
                      styles.detailsButtonText,
                      { color: theme.valueTextColor },
                    ]}
                  >
                    {subItem.type === "fertilizer"
                      ? subItem.chemical_formula
                      : subItem.climate}
                  </Text>
                </LinearGradient>
              </View>
              <View style={{ marginBottom: height * 0.01 }}>
                <Text
                  style={[
                    styles.detailsLabel,
                    {
                      color: theme.primaryColor,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  {subItem.type === "fertilizer"
                    ? translation("items.common_form")
                    : translation("items.substrate")}
                </Text>
                <LinearGradient
                  colors={[
                    theme.linearGradientColorOne,
                    theme.linearGradientColorTwo,
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.detailsFeild}
                >
                  <Text
                    style={[
                      styles.detailsButtonText,
                      { color: theme.valueTextColor },
                    ]}
                  >
                    {subItem.type === "fertilizer"
                      ? subItem.common_form
                      : subItem.substrate}
                  </Text>
                </LinearGradient>
              </View>
              <View style={{ marginBottom: height * 0.01 }}>
                <Text
                  style={[
                    styles.detailsLabel,
                    {
                      color: theme.primaryColor,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  {subItem.type === "fertilizer"
                    ? translation("items.approximate_proportions")
                    : translation("items.temperatures")}
                </Text>
                <LinearGradient
                  colors={[
                    theme.linearGradientColorOne,
                    theme.linearGradientColorTwo,
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.detailsFeild}
                >
                  <Text
                    style={[
                      styles.detailsButtonText,
                      { color: theme.valueTextColor },
                    ]}
                  >
                    {subItem.type === "fertilizer"
                      ? subItem.approximate_proportions
                      : subItem.temperatures}
                  </Text>
                </LinearGradient>
              </View>
              <View style={{ marginBottom: height * 0.01 }}>
                {subItem.type === "fertilizer" && (
                  <>
                    <Text
                      style={[
                        styles.detailsLabel,
                        {
                          color: theme.primaryColor,
                          textAlign: isRTL ? "right" : "left",
                        },
                      ]}
                    >
                      {translation("items.symptoms")}
                    </Text>
                    <LinearGradient
                      colors={[
                        theme.linearGradientColorOne,
                        theme.linearGradientColorTwo,
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.detailsFeild}
                    >
                      <Text
                        style={[
                          styles.detailsButtonText,
                          { color: theme.valueTextColor },
                        ]}
                      >
                        {subItem.symptoms}
                      </Text>
                    </LinearGradient>
                  </>
                )}
              </View>
              <View style={{ marginBottom: height * 0.01 }}>
                {subItem.type === "fertilizer" && subItem.solubility ? (
                  <>
                    <Text
                      style={[
                        styles.detailsLabel,
                        {
                          color: theme.primaryColor,
                          textAlign: isRTL ? "right" : "left",
                        },
                      ]}
                    >
                      {translation("items.solubility")}
                    </Text>
                    <LinearGradient
                      colors={[
                        theme.linearGradientColorOne,
                        theme.linearGradientColorTwo,
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.detailsFeild}
                    >
                      <Text
                        style={[
                          styles.detailsButtonText,
                          { color: theme.valueTextColor },
                        ]}
                      >
                        {subItem.solubility}
                      </Text>
                    </LinearGradient>
                  </>
                ) : subItem.type !== "fertilizer" ? (
                  <>
                    <Text
                      style={[
                        styles.detailsLabel,
                        {
                          color: theme.primaryColor,
                          textAlign: isRTL ? "right" : "left",
                        },
                      ]}
                    >
                      {translation("items.production_time")}
                    </Text>
                    <LinearGradient
                      colors={[
                        theme.linearGradientColorOne,
                        theme.linearGradientColorTwo,
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.detailsFeild}
                    >
                      <Text
                        style={[
                          styles.detailsButtonText,
                          { color: theme.valueTextColor },
                        ]}
                      >
                        {subItem.productiontime}
                      </Text>
                    </LinearGradient>
                  </>
                ) : null}
              </View>
              <View style={{ marginBottom: height * 0.01 }}>
                <Text
                  style={[
                    styles.detailsLabel,
                    {
                      color: theme.primaryColor,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  {subItem.type === "fertilizer"
                    ? translation("items.indications")
                    : translation("items.humidity")}
                </Text>
                <LinearGradient
                  colors={[
                    theme.linearGradientColorOne,
                    theme.linearGradientColorTwo,
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.detailsFeild}
                >
                  <Text
                    style={[
                      styles.detailsButtonText,
                      { color: theme.valueTextColor },
                    ]}
                  >
                    {subItem.type === "fertilizer"
                      ? subItem.indications
                      : subItem.humidity}
                  </Text>
                </LinearGradient>
              </View>
              <View style={{ marginBottom: height * 0.01 }}>
                <Text
                  style={[
                    styles.detailsLabel,
                    {
                      color: theme.primaryColor,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  {subItem.type === "fertilizer"
                    ? translation("items.application")
                    : translation("items.profit")}
                </Text>
                <LinearGradient
                  colors={[
                    theme.linearGradientColorOne,
                    theme.linearGradientColorTwo,
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.detailsFeild}
                >
                  <Text
                    style={[
                      styles.detailsButtonText,
                      { color: theme.valueTextColor },
                    ]}
                  >
                    {subItem.type === "fertilizer"
                      ? subItem.application
                      : subItem.profit}
                  </Text>
                </LinearGradient>
              </View>
            </View>
            <ConfirmModal
              visible={showSaveModal}
              message={translation("g.sure", {
                Action: subItem.is_saved
                  ? translation("g.unsave")
                  : translation("g.save"),
              })}
              onCancel={() => setShowSaveModal(false)}
              onConfirm={() => {
                handleSave(subItem);
              }}
            />
            <Loading text={"GreenSight"} visible={loading} />
          </ScrollView>
        </>
      );
    }

    const filteredItems = items.filter((item) =>
      selectedCategory
        ? translation(`items.${item.catagory}`) === selectedCategory
        : true
    );

    return (
      <>
        <View
          style={{
            justifyContent: "space-between",
            flexDirection: isRTL ? "row-reverse" : "row",
            height: 50,
            alignItems: "center",
            width: width,
          }}
        >
          <TouchableOpacity
            onPress={handleBack}
            style={{
              
              height: 50,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                flexDirection: isRTL ? "row-reverse" : "row",
                alignItems: "center",
              }}
            >
              <Image
                source={require("../assets/items/arrow.png")}
                style={[
                  { tintColor: theme.primaryColor, bottom: 0 },
                  isRTL && { transform: [{ rotate: "180deg" }] },
                ]}
              />
              <Text style={[styles.back, { color: theme.primaryColor }]}>
                {isSaveItem
                  ? translation("items.save")
                  : isDeletedItem
                  ? translation("items.deleted")
                  : filteredItems[0]?.type === "fertilizer"
                  ? translation("items.fertilizers")
                  : translation("items.plants")}
              </Text>
            </View>
          </TouchableOpacity>
          {user?.isAdmin && (
            <TouchableOpacity
              disabled={selectedDeleteIds.length === 0}
              onPress={() => {
                if (selectedDeleteIds.length) setShowModal(true);
              }}
            >
              <Image
                source={
                  isDeletedItem
                    ? require("../assets/items/unDeleteIcon.png")
                    : require("../assets/items/deleteIcon.png")
                }
                style={[
                  styles.deleteIcon,
                  selectedDeleteIds.length && styles.delete,
                  {
                    right: isRTL ? undefined : width * 0.05,
                    left: isRTL ? width * 0.05 : undefined,
                  },
                ]}
              />
            </TouchableOpacity>
          )}
        </View>
        <View
          style={[styles.line, { backgroundColor: theme.lineBackgroundColor }]}
        ></View>

        <Text style={[styles.header, { color: theme.primaryColor }]}>
          {selectedCategory}
        </Text>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          style={{
            flex: 1,
            backgroundColor: theme.backgroundColor,
            paddingLeft: width * 0.01,
            paddingRight: width * 0.01,
          }}
        >
          <View
            style={[styles.imgContainer, { paddingBottom: insets.bottom + 20 }]}
          >
            {filteredItems.length === 0 ? (
              <View
                style={{
                  width: "100%",
                  height: height * 0.4,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: width * 0.1,
                    fontFamily: Colors.primaryFontBold,
                    color: theme.primaryColor,
                    opacity: 0.7,
                  }}
                >
                  {translation("g.no_items")}
                </Text>
              </View>
            ) : (
              filteredItems.map((item, index) => (
                <View style={styles.dataContainer} key={index}>
                  <Image source={{ uri: item.img }} style={styles.mainImage} />

                  {user?.isAdmin && (
                    <TouchableOpacity
                      style={[
                        styles.deleteCornerWrapper,
                        isRTL
                          ? { left: 0, borderTopLeftRadius: 10 }
                          : { right: 0, borderTopRightRadius: 10 },
                      ]}
                      onPress={() =>
                        setSelecteDeletedIds((prev) =>
                          prev.includes(item.id)
                            ? prev.filter((x) => x !== item.id)
                            : [...prev, item.id]
                        )
                      }
                    >
                      <View
                        style={[
                          styles.deleteCornerSquare,
                          {
                            transform: [{ rotate: isRTL ? "-45deg" : "45deg" }],
                            top: -45,
                            ...(isRTL ? { left: -45 } : { right: -45 }),
                          },
                          selectedDeleteIds.includes(item.id) && { opacity: 1 },
                        ]}
                      >
                        <Image
                          source={
                            isDeletedItem
                              ? require("../assets/items/unDeleteIcon.png")
                              : require("../assets/items/deleteIcon.png")
                          }
                          style={[
                            styles.deleteIconImage,
                            {
                              transform: [
                                { rotate: isRTL ? "45deg" : "-45deg" },
                              ],
                              top: "70%",
                              ...(isRTL ? { right: "40%" } : { left: "40%" }),
                            },
                            selectedDeleteIds.includes(item.id) &&
                              styles.selectedItem,
                          ]}
                        />
                      </View>
                    </TouchableOpacity>
                  )}

                  <View style={styles.overlay}>
                    <Image
                      source={
                        colorScheme == "light"
                          ? require("../assets/items/wave_1.png")
                          : require("../assets/items/wave_1_dark.png")
                      }
                      style={styles.wave1}
                    />
                    <Image
                      source={
                        colorScheme == "light"
                          ? require("../assets/items/wave_2.png")
                          : require("../assets/items/wave_2_dark.png")
                      }
                      style={styles.wave2}
                    />
                    <Text style={[styles.title, { color: theme.nameText }]}>
                      {item.name}
                    </Text>

                    <TouchableOpacity
                      style={[
                        styles.button,
                        {
                          alignSelf: isRTL ? "flex-start" : "flex-end",
                          marginBottom: 10,
                        },
                      ]}
                      onPress={() => setSelectedItem(item.id)}
                    >
                      <View
                        style={{
                          flexDirection: isRTL ? "row-reverse" : "row",
                        }}
                      >
                        <Text
                          style={[
                            styles.detailsText,
                            { color: theme.nameText },
                          ]}
                        >
                          {translation("g.details")}
                        </Text>
                        <Image
                          source={require("../assets/items/small_arrow.png")}
                          style={[
                            { tintColor: theme.arrow },
                            isRTL && { transform: [{ rotate: "180deg" }] },
                          ]}
                          resizeMode="contain"
                        />
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
          <ConfirmModal
            visible={showModal}
            message={translation("g.sure", {
              Action: isDeletedItem
                ? translation("g.un_delete")
                : translation("g.delete"),
            })}
            onCancel={() => setShowModal(false)}
            onConfirm={() => {
              setShowModal(false);
              handledelete(selectedDeleteIds);
            }}
          />
        </ScrollView>
        <Loading text={"GreenSight"} visible={loading} />
      </>
    );
  }
  return (
    <>
      <TouchableOpacity
        onPress={handleBack}
        style={{
          alignSelf: isRTL ? "flex-end" : "flex-start",
          height: 50,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            flexDirection: isRTL ? "row-reverse" : "row",
            alignItems: "center",
          }}
        >
          <Image
            source={require("../assets/items/arrow.png")}
            style={[
              { tintColor: theme.primaryColor, bottom: 0 },
              isRTL && { transform: [{ rotate: "180deg" }] },
            ]}
          />
          <Text style={[styles.back, { color: theme.primaryColor }]}>
            {translation("g.home")}
          </Text>
        </View>
      </TouchableOpacity>
      <View
        style={[styles.line, { backgroundColor: theme.lineBackgroundColor }]}
      ></View>
      <Text style={[styles.header, { color: theme.primaryColor }]}>
        {title}
      </Text>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        style={{
          flex: 1,
          backgroundColor: theme.backgroundColor,
          paddingLeft: width * 0.01,
          paddingRight: width * 0.01,
        }}
      >
        <View
          style={[styles.imgContainer, { paddingBottom: insets.bottom + 20 }]}
        >
          {catagory.map((item, index) => (
            <View style={styles.dataContainer} key={index}>
              <Image source={images[item.img]} style={styles.mainImage} />
              <View style={styles.overlay}>
                <Image
                  source={
                    colorScheme == "light"
                      ? require("../assets/items/wave_1.png")
                      : require("../assets/items/wave_1_dark.png")
                  }
                  style={styles.wave1}
                />
                <Image
                  source={
                    colorScheme == "light"
                      ? require("../assets/items/wave_2.png")
                      : require("../assets/items/wave_2_dark.png")
                  }
                  style={styles.wave2}
                />
                <Text style={[styles.title, { color: theme.nameText }]}>
                  {translation(`items.${item.catagory}`)}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.button,
                    {
                      alignSelf: isRTL ? "flex-start" : "flex-end",
                      marginBottom: 10,
                    },
                  ]}
                  onPress={() =>
                    setSelectedCategory(translation(`items.${item.catagory}`))
                  }
                >
                  <View
                    style={{
                      flexDirection: isRTL ? "row-reverse" : "row",
                    }}
                  >
                    <Text
                      style={[styles.detailsText, { color: theme.nameText }]}
                    >
                      {translation("g.details")}
                    </Text>

                    <Image
                      source={require("../assets/items/small_arrow.png")}
                      style={[
                        { tintColor: theme.arrow },
                        isRTL && { transform: [{ rotate: "180deg" }] },
                      ]}
                      resizeMode="contain"
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </>
  );
};

export default Items;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  back: {
    fontFamily: Colors.primaryFontBold,
    fontSize: 20,
  },
  header: {
    fontSize: 38,
    textAlign: "center",
    fontFamily: Colors.primaryFontBold,
    marginBottom: width * 0.05,
  },
  line: {
    width: width,
    height: 3,
  },
  imgContainer: {
    display: "flex",
    justifyContent: "space-evenly",
    flexDirection: "row",
    flexWrap: "wrap",
    width: width,
  },
  dataContainer: {
    position: "relative",
    marginBottom: height * 0.1,
    alignSelf: "flex-start",
  },
  mainImage: {
    width: width * 0.45,
    height: width * 0.5,
    borderRadius: 10,
  },
  overlay: {
    position: "absolute",
    bottom: -60,
    width: "100%",
  },
  wave1: {
    position: "absolute",
    bottom: 0,
    borderRadius: 10,
    width: "100%",
  },
  wave2: {
    borderRadius: 10,
    width: "100%",
  },
  title: {
    position: "absolute",
    fontFamily: Colors.primaryFontBold,
    textAlign: "center",
    top: 30,
    fontSize: width * 0.03,
    width: "100%",
  },
  button: {
    position: "absolute",
    bottom: 0,
  },
  detailsText: {
    fontFamily: Colors.primaryFontBold,
    marginHorizontal: 6,
  },
  detailsNameContainer: {
    justifyContent: "center",
  },
  detailsName: {
    fontFamily: Colors.primaryFontBold,
    textAlign: "center",
    width: "100%",
  },
  detailsImage: {
    width: width * 0.3,
    height: width * 0.4,
    borderRadius: 30,
  },
  overViewName: {
    fontFamily: Colors.primaryFontBold,
    paddingBottom: height * 0.02,
  },
  detailsLabel: {
    fontSize: width * 0.04,
    fontFamily: Colors.primaryFontBold,
    marginBottom: height * 0.01,
  },
  detailsFeild: {
    minHeight: height * 0.06,
    borderRadius: 20,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: width * 0.04,
  },
  detailsButtonText: {
    fontSize: width * 0.07,
    fontFamily: Colors.primaryFont,
  },
  deleteCornerWrapper: {
    position: "absolute",
    top: 0,
    width: 90,
    height: 90,
    overflow: "hidden",
    borderTopRightRadius: 10,
  },
  deleteCornerSquare: {
    backgroundColor: Colors.deleteIconBackgroundColor,
    width: "100%",
    height: "100%",
    justifyContent: "flex-end",
    alignItems: "flex-end",
    position: "absolute",
    opacity: 0.8,
  },
  deleteIcon: {
    width: 30,
    height: 30,
    tintColor: Colors.primaryColor,
    opacity: 0.5,
  },
  delete: {
    tintColor: "red",
    opacity: 1,
  },
  deleteIconImage: {
    width: 20,
    height: 20,
    tintColor: "black",
    position: "absolute",
  },
  selectedItem: {
    tintColor: Colors.deleteIconColor,
  },
  saveCornerWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 90,
    height: 90,
    overflow: "hidden",
    borderTopLeftRadius: 10,
  },
  saveCornerSquare: {
    backgroundColor: "green",
    width: "100%",
    height: "100%",
    justifyContent: "flex-end",
    alignItems: "flex-end",
    transform: [{ rotate: "-45deg" }],
    position: "absolute",
    top: -45,
    left: -45,
    opacity: 0.8,
  },
  saveIconImage: {
    height: 50,
    right: width * 0.05,
    backgroundColor: "black",
  },
});
