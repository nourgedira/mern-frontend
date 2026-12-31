
import axiosInstance from "../api/axios";

// ================= AUTHENTIFICATION =================

export const registerUser = (data) =>
  axiosInstance.post("/auth/register", data);

export const loginUser = (data) =>
  axiosInstance.post("/auth/login", data);

// ================= UTILISATEURS =================

export const getUsers = () =>
  axiosInstance.get("/users");

export const deleteUser = (id) =>
  axiosInstance.delete(`/users/${id}`);

// ================= PROFIL =================

export const getMyProfile = () =>
  axiosInstance.get("/auth/me");

export const updateProfile = (data) =>
  axiosInstance.put("/auth/me", data);

// ================= OFFRES =================

export const getOffers = (params) =>
  axiosInstance.get("/offers", { params });

export const getMyOffers = () =>
  axiosInstance.get("/offers/mine/list");

export const getOfferById = (id) =>
  axiosInstance.get(`/offers/${id}`);

export const createOffer = (data) =>
  axiosInstance.post("/offers", data);

export const updateOffer = (id, data) =>
  axiosInstance.put(`/offers/${id}`, data);

export const deleteOffer = (id) =>
  axiosInstance.delete(`/offers/${id}`);

// ================= CANDIDATURES =================

// Envoyer une candidature avec deux fichiers PDF
export const applyToOffer = (offerId, formData) => {
  return axiosInstance.post(
    `/applications/offer/${offerId}`,
    formData,
    {
      headers: {
        "Content-Type": undefined
      },
      transformRequest: [(data) => data]
    }
  );
};

// Mes candidatures
export const getMyApplications = () =>
  axiosInstance.get("/applications/mine");

// Candidatures d'une offre
export const getOfferApplications = (offerId) =>
  axiosInstance.get(`/applications/offer/${offerId}`);

// Modifier le statut
export const updateApplicationStatus = (id, status) =>
  axiosInstance.put(`/applications/${id}/status`, { status });

// Supprimer une candidature
export const withdrawApplication = (id) =>
  axiosInstance.delete(`/applications/${id}`);

// Candidatures reçues
export const getReceivedApplications = () =>
  axiosInstance.get("/applications/recruiter");

// Ouvrir un CV ou une lettre
export const openApplicationFile = async (id, type) => {
  const response = await axiosInstance.get(
    `/applications/${id}/file/${type}`,
    {
      responseType: "blob"
    }
  );

  const fileURL = URL.createObjectURL(response.data);

  window.open(fileURL, "_blank", "noopener,noreferrer");

  setTimeout(() => {
    URL.revokeObjectURL(fileURL);
  }, 60000);
};

// ================= ENTRETIENS =================

export const getMyInterviews = () =>
  axiosInstance.get("/interviews/mine");

export const getApplicationInterviews = (appId) =>
  axiosInstance.get(`/interviews/application/${appId}`);

export const createInterview = (data) =>
  axiosInstance.post("/interviews", data);

export const updateInterview = (id, data) =>
  axiosInstance.put(`/interviews/${id}`, data);

export const deleteInterview = (id) =>
  axiosInstance.delete(`/interviews/${id}`);
