
import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "https://mern-x43q.onrender.com/api",
  timeout: 30000
});

// Ajouter automatiquement le token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Ne jamais forcer application/json pour FormData
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error(
      "Erreur API :",
      error.response?.data || error.message
    );

    return Promise.reject(error);
  }
);

export default axiosInstance;
