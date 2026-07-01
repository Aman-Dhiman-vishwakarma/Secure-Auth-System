import axios from "axios";
import { server } from "./main";

const getCookie = (cookieName) => {
  if (!cookieName) return null;

  const cookies = document.cookie.split(";");

  for (const cookie of cookies) {
    const [name, ...value] = cookie.trim().split("=");

    if (name === cookieName) {
      return decodeURIComponent(value.join("="));
    }
  }

  return null;
};

const api = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true, // cookie bhejne ke liye
});

api.interceptors.request.use(
  (config) => {
    const csrfProtectedMethods = ["post", "put", "patch", "delete"];

    if (csrfProtectedMethods.includes(config.method?.toLowerCase())) {
      const csrfToken = getCookie("csrfToken");

      if (csrfToken) {
        config.headers["X-CSRF-Token"] = csrfToken;
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });

  failedQueue = [];
};

let isRefreshingCsrf = false;
let csrfFailedQueue = [];

const csrfProcessQueue = (error) => {
  csrfFailedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve();
    }
  });

  csrfFailedQueue = [];
};

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (originalRequest?.url?.includes("/user/refresh")) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      // Refresh already chal raha hai
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => {
          // Refresh complete hone ke baad
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Refresh token cookie browser automatically bhej dega
        await axios.post(
          `${server}/api/v1/user/refresh`,
          {},
          { withCredentials: true },
        );
        processQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response?.status === 403 && !originalRequest._csrfRetry) {
      const errorCode = error.response.data?.code || "";

      if (!errorCode.startsWith("CSRF_")) {
        return Promise.reject(error);
      }

      if (isRefreshingCsrf) {
        return new Promise((resolve, reject) => {
          csrfFailedQueue.push({ resolve, reject });
        }).then(() => {
          return api(originalRequest);
        });
      }
      originalRequest._csrfRetry = true;
      isRefreshingCsrf = true;

      try {
        await axios.post(
          `${server}/api/v1/user/refresh-csrf`,
          {},
          { withCredentials: true },
        );
        csrfProcessQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        csrfProcessQueue(refreshError);
        return Promise.reject(refreshError);
      } finally {
        isRefreshingCsrf = false;
      }
    }
    return Promise.reject(error);
  },
);

export default api;
