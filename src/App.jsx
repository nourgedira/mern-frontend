
import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import ApplyOffer from "./pages/ApplyOffer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Offers from "./pages/Offers";
import OfferDetail from "./pages/OfferDetail";
import Profile from "./pages/Profile";
import MyApplications from "./pages/MyApplications";
import MyInterviews from "./pages/MyInterviews";
import EditOffer from "./pages/EditOffer";

import OfferApplications from "./pages/OfferApplications";
import AdminUsers from "./pages/AdminUsers";
import NotFound from "./pages/NotFound";

const staff = ["recruiter", "admin"];

export default function App() {
  return (
    <Routes>

      {/* Pages sans Sidebar */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Pages avec MainLayout et Sidebar */}
      <Route element={<MainLayout />}>

        {/* Accueil */}
        <Route path="/" element={<Home />} />

        {/* Offres */}
        <Route path="/offers" element={<Offers />} />
        <Route path="/offers/:id" element={<OfferDetail />} />
        <Route path="/apply/:offerId" element={<ApplyOffer />} />

        {/* Profil */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Espace candidat */}
        <Route
          path="/my-applications"
          element={
            <ProtectedRoute roles={["candidate"]}>
              <MyApplications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-interviews"
          element={
            <ProtectedRoute roles={["candidate"]}>
              <MyInterviews />
            </ProtectedRoute>
          }
        />

        {/* Recruteur et administrateur */}
        <Route
          path="/applications"
          element={
            <ProtectedRoute roles={staff}>
              <OfferApplications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/offers/:id/applications"
          element={
            <ProtectedRoute roles={staff}>
              <OfferApplications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/offers/:id/edit"
          element={
            <ProtectedRoute roles={staff}>
              <EditOffer />
            </ProtectedRoute>
          }
        />

        {/* Administrateur */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        {/* Page introuvable */}
        <Route path="*" element={<NotFound />} />

      </Route>

    </Routes>
  );
}
