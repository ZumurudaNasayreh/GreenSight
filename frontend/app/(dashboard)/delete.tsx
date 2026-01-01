import { useContext, useEffect, useState } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Items from "../../components/Items";
import { translation } from "../../services/translateService";
import { router } from "expo-router";
import { Colors } from "../../constants/Colors";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserContext } from "../../services/auth/auth";
import Loading from "../../components/loading";
const { width } = Dimensions.get("window");
const DELETEDITEMS_KEY = "deletedItems_cache";
import { getAllDeletedItems } from "../../services/items/itemsService";
import { ThemeContext } from "../../services/theme/theme";
import { ToastMessages } from "../../services/ToastService";
import Error from "../../components/502";
import ConfirmModal from "../../components/ConfirmModal";

export default function ProductList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { colorScheme } = useContext(ThemeContext);
  const theme = Colors[colorScheme] ?? Colors.light;
  const { refreshToken, token, logout, user } = useContext(UserContext);
  const [modelShow, setModelShow] = useState(false);

  useEffect(() => {
    if (!user?.id) return;

    const getData = async () => {
      try {
        const cached = await AsyncStorage.getItem(DELETEDITEMS_KEY);

        if (cached) {
          setItems(JSON.parse(cached));
          setLoading(false);
        }

        const data = await getAllDeletedItems(token, refreshToken, user.id);

        if (!data.success && data.error === "LOGOUT_REQUIRED") {
          setModelShow(true);
          ToastMessages.error(translation("errors.logout_required"));
          return;
        }

        if (!data.success) {
          if (!cached) {
            setError(true);
            ToastMessages.error(translation("errors.server_error"));
            return;
          }
        }

        if (data.success && Array.isArray(data.items)) {
          setItems(data.items);
          await AsyncStorage.setItem(
            DELETEDITEMS_KEY,
            JSON.stringify(data.items)
          );
        }
      } catch (err) {
        const cached = await AsyncStorage.getItem(DELETEDITEMS_KEY);

        if (!cached) {
          setError(true);
          return;
        }

        setItems(JSON.parse(cached));
      } finally {
        setLoading(false);
      }
    };

    getData();
  }, [token, refreshToken, user?.id]);

  const handleLogout = async () => {
    setModelShow(false);
    setLoading(true);
    const data = await logout(token, refreshToken);
    if (data) {
      setLoading(false);
      router.replace("/login");
      return;
    }
    setLoading(false);
    return;
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.backgroundColor }]}
    >
      {error ? (
        <Error />
      ) : (
        <View style={{ flex: 1 }}>
          <Items
            data={items}
            catagory={[
              { catagory: "nitrogen_fertilizers", img: "nitrogen" },
              { catagory: "micrinurent_fertilizers", img: "micrinurent" },
              { catagory: "potassium_fertilizers", img: "potassium" },
              { catagory: "phoshate_fertilizers", img: "phoshate" },
              { catagory: "fungi", img: "mushroom" },
              { catagory: "shrubs", img: "shrubs" },
              { catagory: "trees", img: "trees" },
              { catagory: "herbaceous", img: "herbs" },
            ]}
            title={translation("items.deleted_item")}
            isDeletedItem={true}
          />
        </View>
      )}

      <Loading text={"GreenSight"} visible={loading} />
      <ConfirmModal
        visible={modelShow}
        isLogout={true}
        onConfirm={handleLogout}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    display: "flex",
    height: "100%",
    flexDirection: "column",
  },
  loadFont: {
    fontSize: width * 0.1,
    fontFamily: Colors.primaryFontBold,
  },
  loadDetails: {
    fontSize: width * 0.04,
    fontFamily: Colors.primaryFontBold,
    textAlign: "center",
    width: 300,
  },
});
