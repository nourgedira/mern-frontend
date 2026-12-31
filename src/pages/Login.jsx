
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import {
  Mail,
  Lock,
  Briefcase,
  ArrowRight,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck
} from "lucide-react";

import api from "../api/axios";
import { loginSuccess } from "../redux/authSlice";
import "./Login.css";

export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      console.log("Réponse backend :", data);

      if (!data.user || !data.token) {
        throw new Error("Réponse du serveur invalide.");
      }

      // Enregistrer la session utilisateur
      dispatch(
        loginSuccess({
          user: data.user,
          token: data.token,
        })
      );

      // Redirection vers la page Accueil pour tous les rôles
      navigate("/", { replace: true });

    } catch (err) {
      console.error("Erreur connexion :", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Email ou mot de passe incorrect."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* BACKGROUND */}
      <div className="login-circle login-circle-one"></div>
      <div className="login-circle login-circle-two"></div>

      {/* LOGIN CARD */}
      <div className="login-card">

        {/* LOGO */}
        <div className="login-logo">
          <div className="login-logo-icon">
            <Briefcase size={25} />
          </div>

          <span>
            Talent<span>Connect</span>
          </span>
        </div>

        {/* HEADING */}
        <div className="login-heading">

          <div className="login-heading-icon">
            <LogIn size={27} />
          </div>

          <h1>Bon retour !</h1>

          <p>
            Connectez-vous à votre compte pour accéder
            à votre espace professionnel.
          </p>

        </div>

        {/* ERROR */}
        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit}>

          {/* EMAIL */}
          <div className="login-field">

            <label htmlFor="email">
              Adresse email
            </label>

            <div className="login-input">
              <Mail size={19} />

              <input
                id="email"
                type="email"
                name="email"
                placeholder="exemple@email.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

          </div>

          {/* PASSWORD */}
          <div className="login-field">

            <label htmlFor="password">
              Mot de passe
            </label>

            <div className="login-input">
              <Lock size={19} />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Entrez votre mot de passe"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
              >
                {showPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />
                }
              </button>

            </div>

          </div>

          {/* SECURITY INFO */}
          <div className="login-security">
            <ShieldCheck size={17} />
            <span>
              Connexion sécurisée à votre espace
            </span>
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? (
              "Connexion en cours..."
            ) : (
              <>
                Se connecter
                <ArrowRight size={19} />
              </>
            )}
          </button>

        </form>

        {/* REGISTER LINK */}
        <div className="login-register">
          Vous n'avez pas encore de compte ?
          <Link to="/register">
            Créer un compte
          </Link>
        </div>

        {/* FOOTER */}
        <div className="login-footer">
          © 2026 TalentConnect. Tous droits réservés.
        </div>

      </div>

    </div>
  );
}
