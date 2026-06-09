import axios from "axios";

// Use proxied URL through Vite dev server
const BASE_URL = process.env.NODE_ENV === "production" 
  ? "https://sejaya-uat.finflux.io/fineract-provider"
  : "/fineract-provider";

// Create axios instance with base URL
const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor to include token in header
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage and redirect to login
      localStorage.removeItem("authToken");
      localStorage.removeItem("userCredentials");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default apiClient;
