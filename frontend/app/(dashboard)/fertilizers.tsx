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
const { width, height } = Dimensions.get("window");
const FERTILIZERS_KEY = "fertilizers_cache";
const UPDATED_KEY = "fertilizers_last_updated";
import { getAllFertilizers } from "../../services/items/itemsService";
import { ThemeContext } from "../../services/theme/theme";
import { ToastMessages } from "../../services/ToastService";
import Error from "../../components/502";
import ConfirmModal from "../../components/ConfirmModal";

export default function ProductList() {
  const [fertilizers, setFertilizers] = useState([]);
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
        const cached = await AsyncStorage.getItem(FERTILIZERS_KEY);
        const lastUpdated = await AsyncStorage.getItem(UPDATED_KEY);

        if (cached) {
          setFertilizers(JSON.parse(cached));
          setLoading(false);
        }

        const data = await getAllFertilizers(
          token,
          refreshToken,
          cached,
          lastUpdated,
          user.id
        );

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

        if (data.success && Array.isArray(data.fertilizers)) {
          setFertilizers(data.fertilizers);
          await AsyncStorage.setItem(
            FERTILIZERS_KEY,
            JSON.stringify(data.fertilizers)
          );
        }
      } catch (err) {
        const cached = await AsyncStorage.getItem(FERTILIZERS_KEY);

        if (!cached) {
          setError(true);
          return;
        }

        setFertilizers(JSON.parse(cached));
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
            data={fertilizers}
            catagory={[
              { catagory: "nitrogen_fertilizers", img: "nitrogen" },
              { catagory: "micrinurent_fertilizers", img: "micrinurent" },
              { catagory: "potassium_fertilizers", img: "potassium" },
              { catagory: "phoshate_fertilizers", img: "phoshate" },
            ]}
            title={translation("items.fertilizers_type")}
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
