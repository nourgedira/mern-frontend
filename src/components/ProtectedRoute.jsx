
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

export default function ProtectedRoute({ children, roles }) {
  const location = useLocation();

  const { isAuthenticated, user, token } = useSelector(
    (state) => state.auth
  );

  // Vérifier l'authentification
  const savedToken = token || localStorage.getItem("token");

  if (!savedToken) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Vérifier le rôle
  if (roles && !roles.includes(user?.role)) {
    console.log("Utilisateur :", user);
    console.log("Rôle actuel :", user?.role);
    console.log("Rôles autorisés :", roles);

return <Navigate to="/offers" replace />;  }

  return children;
}
