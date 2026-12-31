
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  User, Camera, Upload, FileText, Save,
  X, CheckCircle, AlertCircle, MapPin,
  Phone, Briefcase, Code
} from "lucide-react";
import axios from "axios";
import "./Profile.css";

const API = "http://localhost:5000/api";

const emptyForm = {
  firstName: "",
  lastName: "",
  phone: "",
  address: "",
  title: "",
  bio: "",
  skills: ""
};

export default function Profile() {
  const { user } = useSelector(state => state.auth);
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState(emptyForm);
  const [photo, setPhoto] = useState(null);
  const [cv, setCv] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [existingCv, setExistingCv] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fileUrl = path => {
    if (!path) return "";
    return path.startsWith("http")
      ? path
      : `http://localhost:5000/${path.replace(/^\/+/, "")}`;
  };

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get(
        `${API}/profiles`,
        { headers }
      );

      const parts = (data.user?.name || user?.name || "")
        .trim().split(/\s+/);

      setFormData({
        firstName: parts[0] || "",
        lastName: parts.slice(1).join(" ") || "",
        phone: data.phone || "",
        address: data.address || "",
        title: data.title || "",
        bio: data.bio || "",
        skills: (data.skills || []).join(", ")
      });

      setPhotoPreview(fileUrl(data.photo));
      setExistingCv(fileUrl(data.cvLink));

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Erreur de récupération du profil."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
      setMessage("Veuillez vous connecter.");
      setMessageType("error");
    }
  }, []);

  const handleChange = e => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handlePhotoChange = e => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Veuillez sélectionner une image.");
      setMessageType("error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("La photo ne doit pas dépasser 5 Mo.");
      setMessageType("error");
      return;
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setMessage("");
  };

  const handleCvChange = e => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Le CV doit être au format PDF.");
      setMessageType("error");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Le CV ne doit pas dépasser 10 Mo.");
      setMessageType("error");
      return;
    }

    setCv(file);
    setMessage("");
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.phone.trim() ||
      !formData.address.trim() ||
      !formData.title.trim() ||
      !formData.skills.trim()
    ) {
      setMessage("Veuillez remplir tous les champs obligatoires.");
      setMessageType("error");
      return;
    }

    if (!existingCv && !cv) {
      setMessage("Veuillez importer votre CV en PDF.");
      setMessageType("error");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (photo) data.append("photo", photo);
      if (cv) data.append("cv", cv);

      const response = await axios.put(
        `${API}/profiles`,
        data,
        { headers }
      );

      const updated = response.data.profile;

      if (updated) {
        setPhotoPreview(fileUrl(updated.photo));
        setExistingCv(fileUrl(updated.cvLink));
      }

      setPhoto(null);
      setCv(null);

      setMessage("Votre profil a été enregistré avec succès !");
      setMessageType("success");

    } catch (error) {
      console.error("Erreur profil:", error.response?.data || error);

      setMessage(
        error.response?.data?.message ||
        "Erreur lors de l'enregistrement."
      );
      setMessageType("error");

    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setPhoto(null);
    setCv(null);
    setMessage("");
    setLoading(true);
    fetchProfile();
  };

  if (loading) {
    return <div className="profile-loading">Chargement du profil...</div>;
  }

  const field = (name, label, placeholder, icon = null) => (
    <div className="profile-field">
      <label htmlFor={name}>
        {icon} {label} <span>*</span>
      </label>
      <input
        id={name}
        name={name}
        value={formData[name]}
        onChange={handleChange}
        placeholder={placeholder}
        required
      />
    </div>
  );

  return (
    <div className="profile-page">

      <div className="profile-header">
        <div className="photo-container">
          {photoPreview ? (
            <img src={photoPreview} alt="Photo de profil" />
          ) : (
            <div className="photo-placeholder">
              <User size={42} />
            </div>
          )}

          <label htmlFor="photo-upload" className="camera-button">
            <Camera size={18} />
          </label>

          <input
            id="photo-upload"
            type="file"
            accept="image/*"
            hidden
            onChange={handlePhotoChange}
          />
        </div>

        <div>
          <h1>Mon profil candidat</h1>
          <p>{user?.email}</p>
          <small>Complétez vos informations professionnelles.</small>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="profile-form">

        <section className="profile-section">
          <h2><User size={20} /> Informations personnelles</h2>

          <div className="profile-grid">

            {field("firstName", "Prénom", "Votre prénom")}

            {field("lastName", "Nom", "Votre nom")}

            <div className="profile-field">
              <label>Email</label>
              <input value={user?.email || ""} disabled />
            </div>

            {field("phone", "Téléphone", "+216 XX XXX XXX", <Phone size={15} />)}

            {field("address", "Adresse", "Ville, gouvernorat", <MapPin size={15} />)}

          </div>
        </section>

        <section className="profile-section">
          <h2><Briefcase size={20} /> Informations professionnelles</h2>

          <div className="profile-grid">

            {field("title", "Titre professionnel", "Ex : Étudiante en génie logiciel")}

            {field("skills", "Compétences", "React, Node.js, MongoDB", <Code size={15} />)}

            <div className="profile-field full-width">
              <label>Présentation personnelle</label>
              <textarea
                name="bio"
                rows="4"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Présentez votre parcours et vos objectifs professionnels..."
              />
            </div>

          </div>
        </section>

        <section className="profile-section">
          <h2><FileText size={20} /> Curriculum Vitae (CV) <span className="required">*</span></h2>

          <div className="cv-upload">
            <FileText size={30} />

            <div className="cv-info">
              <strong>
                {cv?.name || (
                  existingCv ? "CV déjà enregistré" : "Importer votre CV"
                )}
              </strong>
              <span>Format PDF - Maximum 10 Mo</span>

              {existingCv && !cv && (
                <a href={existingCv} target="_blank" rel="noreferrer">
                  Consulter mon CV
                </a>
              )}
            </div>

            <label htmlFor="cv-upload" className="upload-button">
              <Upload size={17} /> Parcourir
            </label>

            <input
              id="cv-upload"
              type="file"
              accept=".pdf,application/pdf"
              hidden
              onChange={handleCvChange}
            />
          </div>
        </section>

        {message && (
          <div className={`profile-message ${messageType}`}>
            {messageType === "success"
              ? <CheckCircle size={18} />
              : <AlertCircle size={18} />}
            {message}
          </div>
        )}

        <div className="profile-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={handleReset}
            disabled={saving}
          >
            <X size={18} /> Annuler
          </button>

          <button
            type="submit"
            className="save-button"
            disabled={saving}
          >
            <Save size={18} />
            {saving ? "Enregistrement..." : "Enregistrer mon profil"}
          </button>
        </div>

      </form>
    </div>
  );
}
