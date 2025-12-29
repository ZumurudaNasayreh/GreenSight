import AsyncStorage from '@react-native-async-storage/async-storage';
import { translation } from '../translateService';
import { ToastMessages } from '../ToastService';
const FERTILIZERS_KEY = "fertilizers_cache";
const FERTILIZERS_UPDATED_KEY = "fertilizers_last_updated";
const PLANTS_KEY = "plants_cache";
const PLANTS_UPDATED_KEY = "plants_last_updated";
const SAVEITEMS_KEY = "saveItems_cache";
const DELETEDITEMS_KEY = "deletedItems_cache";



const API_URL = 'http://192.168.1.87:5000/api/items';

// API
export async function fetchWithTimeout(url: string, options: any = {}, timeoutMs = 5000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    clearTimeout(timeout);
    return response;

  } catch (error: any) {
    clearTimeout(timeout);

    throw new Error("NETWORK_ERROR");
  }
}

export async function post(url: string, body: any, headers: any = {}) {
  try {
    const response = await fetchWithTimeout(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Something went wrong",
      };
    }

    return { success: true, ...data };

  } catch (err: any) {

    return {
      success: false,
      message: translation("errors.server_error")
    };

  }
}

export async function postFormData(url: string, formData: FormData, headers: any = {}) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        ...headers,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Something went wrong",
      };
    }

    return { success: true, ...data };
  } catch (err) {
    return {
      success: false,
      message: translation("errors.server_error"),
    };
  }
}

export async function get(url: string, headers: any = {}) {
  try {
    const response = await fetchWithTimeout(url, {
      method: "GET",
      headers,
    });

    const data = await response.json();


    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Something went wrong",
      };
    }
    const newAccessToken = response.headers.get("x-access-token");

    return { success: true, ...data, newAccessToken };

  } catch (err: any) {

    return {
      success: false,
      message: translation("errors.server_error")
    };

  }
}

export async function getAllFertilizers(token: string, refreshToken: string, cached: string, lastUpdated: string, user_id: number) {

  const data = await get(`${API_URL}/fertilizers?user_id=${user_id}${lastUpdated ? `&since=${lastUpdated}` : ""}`, {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "x-refresh-token": refreshToken,
  },
  );


  if (!data.success) {

    // logout required
    if (data.message === "Refresh token expired or invalid") {

      return { success: false, error: "LOGOUT_REQUIRED", fertilizers: null };
    }

    return { success: false, error: "SERVER_ERROR", fertilizers: null };
  }

  if (data.newAccessToken) {
    await AsyncStorage.setItem("token", data.newAccessToken);
  }

  const current = JSON.parse(cached || "[]");


  const newFertilizers = mergeItems(current, data.fertilizers);

  await AsyncStorage.setItem(FERTILIZERS_KEY, JSON.stringify(newFertilizers));
  await AsyncStorage.setItem(FERTILIZERS_UPDATED_KEY, data.last_updated);
  return { success: true, error: null, fertilizers: newFertilizers };
}

export async function getAllPlants(token: string, refreshToken: string, cached: string, lastUpdated: string, user_id: number) {

  const data = await get(`${API_URL}/plants?user_id=${user_id}${lastUpdated ? `&since=${lastUpdated}` : ""}`, {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "x-refresh-token": refreshToken,
  },
  );


  if (!data.success) {

    // logout required
    if (data.message === "Refresh token expired or invalid") {

      return { success: false, error: "LOGOUT_REQUIRED", plants: null };
    }

    return { success: false, error: "SERVER_ERROR", plants: null };
  }

  if (data.newAccessToken) {
    await AsyncStorage.setItem("token", data.newAccessToken);
  }

  const current = JSON.parse(cached || "[]");


  const newPlants = mergeItems(current, data.plants);

  await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(newPlants));
  await AsyncStorage.setItem(PLANTS_UPDATED_KEY, data.last_updated);
  return { success: true, error: null, plants: newPlants };
}

export async function addItems(token: string, refreshToken: string, formData: FormData) {
  const data = await postFormData(
    `${API_URL}/upload`,
    formData,
    {
      Authorization: `Bearer ${token}`,
      "x-refresh-token": refreshToken,
    }
  );

  if (!data.success) {
    if (data.message === "Refresh token expired or invalid") {
      return { success: false, error: "LOGOUT_REQUIRED" };
    }
    return { success: false, error: "SERVER_ERROR" };
  }

  if (data.newAccessToken) {
    await AsyncStorage.setItem("token", data.newAccessToken);
  }

  return { success: true, error: null };
}

export async function AI(token: string, refreshToken: string, formData: FormData) {
  const data = await postFormData(
    `${API_URL}/identify-plant`,
    formData,
    {
      Authorization: `Bearer ${token}`,
      "x-refresh-token": refreshToken,
    }
  );

  if (!data.success) {
    if (data.message === "Refresh token expired or invalid") {
      return { success: false, error: "LOGOUT_REQUIRED", data: null };
    }
    return { success: false, error: "SERVER_ERROR", data: null };
  }

  if (data.newAccessToken) {
    await AsyncStorage.setItem("token", data.newAccessToken);
  }

  return { success: true, error: null, data: data.data };
}

export async function getAllSaveItems(token: string, refreshToken: string, user_id: number) {

  const data = await get(`${API_URL}/myItems?user_id=${user_id}`, {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "x-refresh-token": refreshToken,
  },
  );


  if (!data.success) {

    // logout required
    if (data.message === "Refresh token expired or invalid") {

      return { success: false, error: "LOGOUT_REQUIRED", items: null };
    }

    return { success: false, error: "SERVER_ERROR", items: null };
  }

  if (data.newAccessToken) {
    await AsyncStorage.setItem("token", data.newAccessToken);
  }

  await AsyncStorage.setItem(SAVEITEMS_KEY, JSON.stringify(data.myItems));

  return { success: true, error: null, items: data.myItems };
}

export async function saveItem(token: string, refreshToken: string, itemId: number, itemType: string, userId: number) {

  const data = await post(`${API_URL}/save`, { itemId, itemType, userId }, {
    'Content-Type': 'application/json', Authorization: `Bearer ${token}`,
    "x-refresh-token": refreshToken,
  });


  if (!data.success) {

    // logout required
    if (data.message === "Refresh token expired or invalid") {
      ToastMessages.error(translation("errors.logout_required"));
      return { success: false, error: "LOGOUT_REQUIRED" };
    }

    ToastMessages.error(translation("errors.server_error"));
    return { success: false, error: "SERVER_ERROR" };
  }

  if (data.newAccessToken) {
    await AsyncStorage.setItem("token", data.newAccessToken);
  }

  return { success: true, error: null };
}

export async function unSaveItem(token: string, refreshToken: string, itemId: number, itemType: string, userId: number) {
  const data = await post(`${API_URL}/unSave`, { itemId, itemType, userId }, {
    'Content-Type': 'application/json', Authorization: `Bearer ${token}`,
    "x-refresh-token": refreshToken,
  });

  if (!data.success) {

    // logout required
    if (data.message === "Refresh token expired or invalid") {
      ToastMessages.error(translation("errors.logout_required"));
      return { success: false, error: "LOGOUT_REQUIRED" };
    }

    ToastMessages.error(translation("errors.server_error"));
    return { success: false, error: "SERVER_ERROR" };
  }

  if (data.newAccessToken) {
    await AsyncStorage.setItem("token", data.newAccessToken);
  }

  await updateSaveItem(itemId, itemType);

  return { success: true, error: null };
}

export async function getAllDeletedItems(token: string, refreshToken: string, user_id: number) {

  const data = await get(`${API_URL}/deletedItems?user_id=${user_id}`, {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "x-refresh-token": refreshToken,
  },
  );


  if (!data.success) {

    // logout required
    if (data.message === "Refresh token expired or invalid") {

      return { success: false, error: "LOGOUT_REQUIRED", items: null };
    }

    return { success: false, error: "SERVER_ERROR", items: null };
  }

  if (data.newAccessToken) {
    await AsyncStorage.setItem("token", data.newAccessToken);
  }

  await AsyncStorage.setItem(DELETEDITEMS_KEY, JSON.stringify(data.deletedItems));

  return { success: true, error: null, items: data.deletedItems };
}

export async function deletItems(token: string, refreshToken: string, itemIds: number[], itemType: string) {

  const data = await post(`${API_URL}/delete`, { itemIds, itemType }, {
    'Content-Type': 'application/json', Authorization: `Bearer ${token}`,
    "x-refresh-token": refreshToken,
  });


  if (!data.success) {

    // logout required
    if (data.message === "Refresh token expired or invalid") {
      ToastMessages.error(translation("errors.logout_required"));
      return { success: false, error: "LOGOUT_REQUIRED" };
    }

    ToastMessages.error(translation("errors.server_error"));
    return { success: false, error: "SERVER_ERROR" };
  }

  if (data.newAccessToken) {
    await AsyncStorage.setItem("token", data.newAccessToken);
  }

  return { success: true, error: null };
}

export async function unDeletItem(token: string, refreshToken: string, itemIds: number[], itemType: string) {

  const data = await post(`${API_URL}/unDelete`, { itemIds, itemType }, {
    'Content-Type': 'application/json', Authorization: `Bearer ${token}`,
    "x-refresh-token": refreshToken,
  });


  if (!data.success) {

    // logout required
    if (data.message === "Refresh token expired or invalid") {
      ToastMessages.error(translation("errors.logout_required"));
      return { success: false, error: "LOGOUT_REQUIRED" };
    }

    ToastMessages.error(translation("errors.server_error"));
    return { success: false, error: "SERVER_ERROR" };
  }

  if (data.newAccessToken) {
    await AsyncStorage.setItem("token", data.newAccessToken);
  }

  await updateDeleteItem(itemIds, itemType);

  return { success: true, error: null };
}

// OTHER FUNCTION
export const updateCachedItem = async (key: string, itemId: number, isSaved: boolean) => {
  const cached = await AsyncStorage.getItem(key);
  if (!cached) return;

  const parsed = JSON.parse(cached);

  const updated = parsed.map(item =>
    item.id === itemId
      ? { ...item, is_saved: isSaved }
      : item
  );

  await AsyncStorage.setItem(key, JSON.stringify(updated));
};

const updateSaveItem = async (itemId: number, type: string) => {
  const cached = await AsyncStorage.getItem(SAVEITEMS_KEY);
  if (!cached) return;

  const parsed = JSON.parse(cached);

  const updated = parsed.filter(
    item => item.id !== itemId && item.type !== type
  );

  await AsyncStorage.setItem(SAVEITEMS_KEY, JSON.stringify(updated));
};

const updateDeleteItem = async (itemIds: number[], type: string) => {
  const cached = await AsyncStorage.getItem(SAVEITEMS_KEY);
  if (!cached) return;

  const parsed = JSON.parse(cached);

  const updated = parsed.filter(
    item => !itemIds.includes(item.id) && item.type !== type
  );

  await AsyncStorage.setItem(SAVEITEMS_KEY, JSON.stringify(updated));
};

const mergeItems = (oldList, newList) => {
  const map = new Map();
  [...oldList, ...newList].forEach((item) => {

    if (item.isdeleted) {

      map.delete(item.id);
    } else {

      map.set(item.id, item);
    }
  });
  return Array.from(map.values());
};


