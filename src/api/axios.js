
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  // Ne pas définir Content-Type globalement ici.
});

// Ajouter le token et gérer FormData
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Vérifier si les données sont des fichiers
    if (config.data instanceof FormData) {
      // Laisser le navigateur définir multipart/form-data
      // avec sa boundary automatiquement.
      delete config.headers["Content-Type"];
    } else if (config.data !== undefined) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Gestion des erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";

    const isAuthRoute =
      url.includes("/auth/login") ||
      url.includes("/auth/register");

    if (status === 401 && !isAuthRoute) {
      console.error("Erreur authentification API :", {
        url,
        status,
        message: error.response?.data?.message
      });
    }

    return Promise.reject(error);
  }
);

export default api;
