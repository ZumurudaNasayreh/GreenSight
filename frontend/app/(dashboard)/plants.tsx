// import { useContext, useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   ActivityIndicator,
//   Image,
//   TouchableOpacity,
//   StyleSheet,
//   Dimensions,
//   useColorScheme,
// } from "react-native";
// import Items from "../../components/Items";
// import { translation } from "../../services/translateService";
// import { router } from "expo-router";
// import { Colors } from "../../constants/Colors";
// import {
//   useSafeAreaInsets,
//   SafeAreaView,
// } from "react-native-safe-area-context";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { ThemeContext } from "../../services/theme/theme";
// const { width, height } = Dimensions.get("window");
// const PLANTS_KEY = "plants_cache";
// const UPDATED_KEY = "plants_last_updated";

// export default function ProductList() {
//   const [plants, setPlants] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const { colorScheme } = useContext(ThemeContext);
//   const theme = Colors[colorScheme] ?? Colors.light;
//   const insets = useSafeAreaInsets();
//   useEffect(() => {
//     const controller = new AbortController();
//     const timeout = setTimeout(() => {
//       controller.abort();
//       setError(translation("g.server_error"));
//       setLoading(false);
//     }, 5000);

//     const getData = async () => {
//       try {
//         const cached = await AsyncStorage.getItem(PLANTS_KEY);
//         const lastUpdated = await AsyncStorage.getItem(UPDATED_KEY);
//         if (cached) {
//           setPlants(JSON.parse(cached));
//           setLoading(false);
//         }
//         const res = await fetch(
//           `http://192.168.1.121:5000/items/plants${
//             lastUpdated ? `?since=${lastUpdated}` : ""
//           }`,
//           {
//             method: "GET",
//             headers: { "Content-Type": "application/json" },
//             signal: controller.signal,
//           }
//         );
//         clearTimeout(timeout);

//         if (!res.ok) {
//           throw new Error("استجابة غير صالحة من السيرفر");
//         }
//         const json = await res.json();

//         const current = JSON.parse(cached || "[]");

//         const newFertilizers = mergePlants(current, json.plants);
//         await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(newFertilizers));
//         await AsyncStorage.setItem(UPDATED_KEY, json.last_updated);

//         setPlants(newFertilizers);
//       } catch (err) {
//         setError(translation("g.server_error"));
//       } finally {
//         setLoading(false);
//       }
//     };

//     getData();
//     const mergePlants = (oldList, newList) => {
//       const map = new Map();
//       [...oldList, ...newList].forEach((item) => {
//         if (item.isDeleted) {
//           map.delete(item.id);
//         } else {
//           map.set(item.id, item);
//         }
//       });
//       return Array.from(map.values());
//     };

//     return () => {
//       clearTimeout(timeout);
//       controller.abort();
//     };
//   }, []);

//   const handleBack = () => {
//     router.replace("/main");
//   };
//   if (loading) {
//     return (
//       <SafeAreaView
//         style={[
//           styles.safeArea,
//           {
//             paddingTop: insets.top,
//             paddingBottom: insets.bottom,
//           },
//         ]}
//       >
//         <TouchableOpacity
//           onPress={handleBack}
//           style={{
//             alignSelf: "flex-start",
//           }}
//         >
//           <Text style={[styles.back]}>
//             <Image source={require("../../assets/items/arrow_en.png")} />
//             {translation("g.home")}
//           </Text>
//         </TouchableOpacity>
//         <View
//           style={[styles.line, { backgroundColor: theme.lineBackgroundColor }]}
//         ></View>
//         <View
//           style={{
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "center",
//             flex: 1,
//           }}
//         >
//           <ActivityIndicator size="large" color="#00A86B" />
//           <Text style={{ marginTop: 10, fontSize: 16, color: "#555" }}>
//             {translation("g.loading")}
//           </Text>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   if (error) {
//     return (
//       <SafeAreaView
//         style={[
//           styles.safeArea,
//           { paddingTop: insets.top, paddingBottom: insets.bottom },
//         ]}
//       >
//         <TouchableOpacity
//           onPress={handleBack}
//           style={{
//             alignSelf: "flex-start",
//           }}
//         >
//           <Text style={[styles.back]}>
//             <Image source={require("../../assets/items/arrow_en.png")} />
//             {translation("g.home")}
//           </Text>
//         </TouchableOpacity>
//         <View
//           style={[styles.line, { backgroundColor: theme.lineBackgroundColor }]}
//         ></View>
//         <View
//           style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
//         >
//           <Text style={{ color: "red", fontSize: 16 }}>{error}</Text>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <View style={{ flex: 1 }}>
//       <Items
//         data={plants}
//         catagory={[
//           { catagory: "fungi", img: "mushroom" },
//           { catagory: "shrubs", img: "shrubs" },
//           { catagory: "trees", img: "trees" },
//           { catagory: "herbaceous", img: "herbs" },
//         ]}
//         type={"plants"}
//         title={translation("items.plant_type")}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: Colors.light.secondaryBackgroundColor,
//   },
//   back: {
//     color: Colors.primaryColor,
//     fontFamily: Colors.primaryFontBold,
//     fontSize: 20,
//     marginBottom: 10,
//   },
//   line: {
//     width: width,
//     height: 3,
//   },
// });

import { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import Items from "../../components/Items";
import { translation } from "../../services/translateService";
import { router } from "expo-router";
import { Colors } from "../../constants/Colors";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserContext } from "../../services/auth/auth";
import Loading from "../../components/loading";
const { width, height } = Dimensions.get("window");
const PLANTS_KEY = "plants_cache";
const UPDATED_KEY = "plants_last_updated";
import { getAllPlants } from "../../services/items/itemsService";
import ErrorModal from "../../components/errorModal";
import { ThemeContext } from "../../services/theme/theme";
import Spacer from "../../components/Spacer";
import { ToastMessages } from "../../services/ToastService";

export default function ProductList() {
  const [plants, setPlants] = useState([]);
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
        const cached = await AsyncStorage.getItem(PLANTS_KEY);
        const lastUpdated = await AsyncStorage.getItem(UPDATED_KEY);

        if (cached) {
          setPlants(JSON.parse(cached));
          setLoading(false);
        }

        const data = await getAllPlants(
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

        if (data.success && Array.isArray(data.plants)) {
          setPlants(data.plants);
          await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(data.plants));
        }
      } catch (err) {
        const cached = await AsyncStorage.getItem(PLANTS_KEY);

        if (!cached) {
          setError(true);
          return;
        }

        setPlants(JSON.parse(cached));
      } finally {
        setLoading(false);
      }
    };

    getData();
  }, [token, refreshToken, user?.id]);

  const handleBack = () => {
    router.replace("/main");
  };

  const handleLogout = async () => {
    setModelShow(false);
    setLoading(true);
    const data = await logout(token, refreshToken);
    if (data) {
      router.replace("/login");
    }
    setLoading(false);
    return;
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.backgroundColor }]}
    >
      {error ? (
        <>
          <TouchableOpacity
            onPress={handleBack}
            style={{ alignSelf: "flex-start" }}
          >
            <Text style={[styles.back]}>
              <Image source={require("../../assets/items/arrow_en.png")} />
              {translation("g.home")}
            </Text>
          </TouchableOpacity>

          <View
            style={[
              styles.line,
              { backgroundColor: theme.lineBackgroundColor },
            ]}
          />
          <View
            style={{
              flex: 1,
              alignItems: "center",
            }}
          >
            {colorScheme === "dark" ? (
              <Image
                source={require("../../assets/items/error/502_dark.png")}
              />
            ) : (
              <Image source={require("../../assets/items/error/502.png")} />
            )}
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
                top: -height * 0.05,
              }}
            >
              <Text
                style={{
                  fontSize: width * 0.1,
                  fontFamily: Colors.primaryFontBold,
                  color: Colors.primaryColor,
                }}
              >
                {translation("g.oops")}
              </Text>
              <Spacer height={25} />
              <Text
                style={{
                  fontSize: width * 0.05,
                  fontFamily: Colors.primaryFontBold,
                  color: Colors.primaryColor,
                  textAlign: "center",
                }}
              >
                {translation("g.502")}
              </Text>
            </View>
          </View>
        </>
      ) : (
        <View style={{ flex: 1 }}>
          <Items
            data={plants}
            catagory={[
              { catagory: "fungi", img: "mushroom" },
              { catagory: "shrubs", img: "shrubs" },
              { catagory: "trees", img: "trees" },
              { catagory: "herbaceous", img: "herbs" },
            ]}
            title={translation("items.plant_type")}
          />
        </View>
      )}

      <Loading text={"GreenSight"} visible={loading} />
      <ErrorModal visible={modelShow} onConfirm={handleLogout} />
    </SafeAreaView>
  );
}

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
