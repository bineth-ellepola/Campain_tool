import axios from "axios";

const apiClient = axios.create({
  baseURL: "https://sejaya.finflux.io/fineract-provider",
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("authToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem("authToken");
      sessionStorage.removeItem("userCredentials");
      window.location.href = "/";
    }

    return Promise.reject(error);
  }
);

export default apiClient;