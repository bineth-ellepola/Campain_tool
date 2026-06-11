import axios from "axios";

const apiClient = axios.create({
  baseURL: "https://sejaya.finflux.io/fineract-provider",
  timeout: 0,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");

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
    const status = error.response?.status;

    if (status === 401 || status === 403) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("userCredentials");

      alert("Your session has expired. Please login again.");

      window.dispatchEvent(new Event("logout"));
    }

    return Promise.reject(error);
  }
);

export default apiClient;