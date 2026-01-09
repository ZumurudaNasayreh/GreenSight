import { createContext, ReactNode, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  loginUser,
  registerUser,
  logoutUser,
  sendEmailUser,
  verifyResetCodeUser,
  resetPasswordUser,
  checkPasswordToEditProfile,
  updateProfile,
} from "./userService";
import { ToastMessages } from "../ToastService";
import { translation } from "../translateService";

interface UserContextType {
  user: any;
  token: any;
  refreshToken: any;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    userName: string
  ) => Promise<boolean>;
  sendEmail: (email: string) => Promise<boolean>;
  verifyResetCode: (email: string, code: string) => Promise<any>;
  resetPassword: (token: string, newPassord: string) => Promise<boolean>;
  logout: (token: string, refreshToken: string) => Promise<boolean>;
  checkPassword: (password: string) => Promise<object>;
  updateSetting: (formData: FormData) => Promise<object>;
  updateUser: (updatedData: Partial<any>) => void;
}

export const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<any>(null);
  const [refreshToken, setRefreshToken] = useState<any>(null);

  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await AsyncStorage.getItem("user");
      const token = await AsyncStorage.getItem("token");
      const refreshToken = await AsyncStorage.getItem("refreshToken");
      if (storedUser) setUser(JSON.parse(storedUser));
      if (token) setToken(token);
      if (refreshToken) setRefreshToken(refreshToken);
    };
    loadUser();
  }, []);

  function updateUser(updatedData: Partial<any>) {
    setUser((prev) => {
      if (!prev) return prev;

      const newUser = {
        ...prev,
        ...updatedData,
      };

      AsyncStorage.setItem("user", JSON.stringify(newUser));
      return newUser;
    });
  }

  async function login(email: string, password: string) {
    const data = await loginUser(email, password);
    if (!data.success || !data.user) {
      ToastMessages.error(translation(`errors.${data.message}`));
      return data.success;
    }
    setUser(data.user);
    setToken(data.accessToken);
    setRefreshToken(data.refreshToken);
    await AsyncStorage.setItem("user", JSON.stringify(data.user));
    await AsyncStorage.setItem("token", data.accessToken);
    await AsyncStorage.setItem("refreshToken", data.refreshToken);
    ToastMessages.success(translation("success.login_success"));
    return data.success;
  }

  async function register(email: string, password: string, userName: string) {
    const data = await registerUser(email, password, userName);
    if (!data.success) {
      ToastMessages.error(translation(`errors.${data.message}`));
      return data.success;
    }
    setUser(data.user);
    setToken(data.accessToken);
    setRefreshToken(data.refreshToken);
    await AsyncStorage.setItem("user", JSON.stringify(data.user));
    await AsyncStorage.setItem("token", data.accessToken);
    await AsyncStorage.setItem("refreshToken", data.refreshToken);
    ToastMessages.success(translation("success.user_create"));
    return data.success;
  }

  async function sendEmail(email: string) {
    const data = await sendEmailUser(email);
    if (!data.success) {
      console.log(data);
      ToastMessages.error(translation(`errors.${data.message}`));
      return data.success;
    }
    return data.success;
  }

  async function verifyResetCode(email: string, code: string) {
    const data = await verifyResetCodeUser(email, code);
    if (!data.success) {
      ToastMessages.error(translation(`errors.${data.message}`));
      return data;
    }
    return data;
  }

  async function resetPassword(token: string, newPassord: string) {
    const data = await resetPasswordUser(token, newPassord);
    if (!data.success) {
      ToastMessages.error(translation(`errors.${data.message}`));
      return data.success;
    }
    return data.success;
  }

  async function logout(token: string, refreshToken: string) {
    const data = await logoutUser(token, refreshToken);
    if (!data.success) {
      ToastMessages.error(data.message);
      return false;
    }
    setUser(null);
    setToken(null);
    setRefreshToken(null);
    await AsyncStorage.multiRemove([
      "user",
      "token",
      "refreshToken",
      "dot",
      "fertilizers_cache",
      "fertilizers_last_updated",
      "plants_last_updated",
      "plants_cache",
      "saveItems_cache",
      "deletedItems_cache",
      "aiResult",
      "editMode",
    ]);
    ToastMessages.success(translation(`success.${data.message}`));
    return true;
  }

  async function checkPassword(password: string) {
    const data = await checkPasswordToEditProfile(
      token,
      refreshToken,
      user.id,
      password
    );
    return data;
  }

  async function updateSetting(formData: FormData) {
    const data = await updateProfile(token, refreshToken, formData, user.id);
    return data;
  }

  return (
    <UserContext.Provider
      value={{
        user,
        token,
        refreshToken,
        login,
        register,
        sendEmail,
        verifyResetCode,
        resetPassword,
        logout,
        checkPassword,
        updateSetting,
        updateUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}
