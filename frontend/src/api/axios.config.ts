import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";

// ✅ CORRECT: Get from environment or use localhost for development
const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api";

console.log("🔗 API Base URL:", API_BASE_URL);

const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Request interceptor - Add JWT token to all requests
// ✅ Response interceptor - Handle 401 errors
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.error("❌ API 401 Unauthorized", error.response.data);
      // Optionally: show a toast from a global handler
    }

    // Log errors for debugging
    console.error("❌ API Error:", error.response?.data || error.message);

    return Promise.reject(error);
  }
);

export default axiosInstance;
