
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import {
  User,
  Mail,
  Lock,
  UserPlus,
  Briefcase,
  GraduationCap,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle
} from "lucide-react";

import api from "../api/axios";
import { loginSuccess } from "../redux/authSlice";
import "./Register.css";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "candidate"
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleRoleChange = (role) => {
    setForm((prev) => ({ ...prev, role }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (form.name.trim().length < 2) {
      setError("Veuillez saisir un nom valide.");
      return;
    }

    if (form.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role
      });

      const user = data.user || data;
      const token = data.token || data.accessToken;

      if (!user || !user.role) {
        throw new Error("Informations utilisateur manquantes.");
      }

      if (token) {
        localStorage.setItem("token", token);
      }

      localStorage.setItem("user", JSON.stringify(user));

      dispatch(loginSuccess({
        ...data,
        user,
        token
      }));

     // Redirection vers la page de connexion après inscription
navigate("/login", {
  state: {
    message: "Votre compte a été créé avec succès. Veuillez vous connecter."
  }
});
    } catch (err) {
      console.error("Erreur inscription :", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Une erreur est survenue pendant l'inscription."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      <div className="register-circle circle-one"></div>
      <div className="register-circle circle-two"></div>

      <div className="register-container">

        {/* LOGO */}

        <div className="register-logo">
          <div className="register-logo-icon">
            <Briefcase size={25} />
          </div>

          <span>
            Talent<span>Connect</span>
          </span>
        </div>

        {/* TITRE */}

        <div className="register-heading">
          <div className="register-heading-icon">
            <UserPlus size={27} />
          </div>

          <h1>Créer votre compte</h1>

          <p>
            Rejoignez TalentConnect et découvrez de nouvelles
            opportunités professionnelles.
          </p>
        </div>

        {/* ERREUR */}

        {error && (
          <div className="register-error">
            {error}
          </div>
        )}

        {/* FORMULAIRE */}

        <form onSubmit={handleSubmit}>

          <div className="register-field">
            <label>Nom complet</label>

            <div className="register-input">
              <User size={19} />

              <input
                type="text"
                name="name"
                placeholder="Ex : Ahmed Ben Ali"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="register-field">
            <label>Adresse email</label>

            <div className="register-input">
              <Mail size={19} />

              <input
                type="email"
                name="email"
                placeholder="exemple@email.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="register-field">
            <label>Mot de passe</label>

            <div className="register-input">
              <Lock size={19} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Minimum 6 caractères"
                value={form.password}
                onChange={handleChange}
                minLength={6}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />
                }
              </button>
            </div>
          </div>

          {/* CHOIX DU ROLE */}

          <div className="register-field">
            <label>Choisissez votre type de compte</label>

            <div className="role-options">

              <button
                type="button"
                className={`role-card ${
                  form.role === "candidate" ? "selected" : ""
                }`}
                onClick={() => handleRoleChange("candidate")}
              >
                {form.role === "candidate" && (
                  <CheckCircle className="role-check" size={19} />
                )}

                <GraduationCap size={28} />

                <strong>Candidat</strong>

                <small>Je cherche un emploi</small>
              </button>

              <button
                type="button"
                className={`role-card ${
                  form.role === "recruiter" ? "selected" : ""
                }`}
                onClick={() => handleRoleChange("recruiter")}
              >
                {form.role === "recruiter" && (
                  <CheckCircle className="role-check" size={19} />
                )}

                <Briefcase size={28} />

                <strong>Recruteur</strong>

                <small>Je recrute des talents</small>
              </button>

            </div>
          </div>

          {/* INSCRIPTION */}

          <button
            type="submit"
            className="register-submit"
            disabled={loading}
          >
            {loading ? (
              "Création en cours..."
            ) : (
              <>
                Créer mon compte
                <ArrowRight size={19} />
              </>
            )}
          </button>

        </form>

        <div className="register-login">
          Vous avez déjà un compte ?
          <Link to="/login"> Se connecter</Link>
        </div>

        <div className="register-bottom">
          © 2026 TalentConnect. Tous droits réservés.
        </div>

      </div>
    </div>
  );
}
