
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { applyToOffer } from "../services/api";
import "./ApplyOffer.css";

export default function ApplyOffer() {
  const { offerId } = useParams();
  const navigate = useNavigate();

  const [cv, setCv] = useState(null);
  const [lettreMotivation, setLettreMotivation] = useState(null);
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const MAX_SIZE = 5 * 1024 * 1024;

  // Vérification des fichiers PDF
  const validateFile = (file) => {
    if (!file) {
      return "Veuillez sélectionner un fichier.";
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return "Le fichier doit être au format PDF.";
    }

    if (file.type && file.type !== "application/pdf") {
      return "Le fichier doit être un fichier PDF.";
    }

    if (file.size === 0) {
      return "Le fichier est vide.";
    }

    if (file.size > MAX_SIZE) {
      return "Le fichier ne doit pas dépasser 5 Mo.";
    }

    return "";
  };

  // Sélection du CV
  const handleCvChange = (e) => {
    const file = e.target.files?.[0] || null;
    setError("");

    if (!file) {
      setCv(null);
      return;
    }

    const validation = validateFile(file);

    if (validation) {
      setError("CV : " + validation);
      setCv(null);
      e.target.value = "";
      return;
    }

    setCv(file);
  };

  // Sélection de la lettre
  const handleLettreChange = (e) => {
    const file = e.target.files?.[0] || null;
    setError("");

    if (!file) {
      setLettreMotivation(null);
      return;
    }

    const validation = validateFile(file);

    if (validation) {
      setError("Lettre de motivation : " + validation);
      setLettreMotivation(null);
      e.target.value = "";
      return;
    }

    setLettreMotivation(file);
  };

  // Envoi de la candidature
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    if (!offerId) {
      setError("Identifiant de l'offre introuvable.");
      return;
    }

    const cvError = validateFile(cv);
    const lettreError = validateFile(lettreMotivation);

    if (cvError) {
      setError("CV : " + cvError);
      return;
    }

    if (lettreError) {
      setError("Lettre de motivation : " + lettreError);
      return;
    }

    // Création du FormData
    const formData = new FormData();

    formData.append("cv", cv);
    formData.append("lettreMotivation", lettreMotivation);
    formData.append("message", message.trim());

    // Vérification avant envoi
    console.log("Données envoyées :");

    for (const [key, value] of formData.entries()) {
      console.log(
        key,
        value instanceof File
          ? {
              name: value.name,
              type: value.type,
              size: value.size
            }
          : value
      );
    }

    try {
      setLoading(true);

      const response = await applyToOffer(offerId, formData);

      console.log("Candidature envoyée :", response.data);

      setSuccess("Votre candidature a été envoyée avec succès !");

      setCv(null);
      setLettreMotivation(null);
      setMessage("");

      setTimeout(() => {
        navigate("/my-applications");
      }, 1200);

    } catch (err) {
      console.error("Erreur candidature :", err);

      console.log("Status :", err.response?.status);
      console.log("Réponse backend :", err.response?.data);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Impossible d'envoyer votre candidature. Réessayez."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="apply-page">
      <div className="apply-card">

        <h1>Déposer ma candidature</h1>

        <p className="apply-description">
          Complétez votre dossier en ajoutant votre CV et votre
          lettre de motivation au format PDF.
        </p>

        {error && (
          <div className="apply-error">
            {error}
          </div>
        )}

        {success && (
          <div className="apply-success">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* CV */}
          <div className="form-group">
            <label htmlFor="cv">
              Votre CV (PDF) *
            </label>

            <input
              id="cv"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleCvChange}
              disabled={loading}
            />

            {cv && (
              <div className="selected-file">
                <span>📄 {cv.name}</span>

                <button
                  type="button"
                  onClick={() => {
                    setCv(null);
                    document.getElementById("cv").value = "";
                  }}
                  disabled={loading}
                >
                  Supprimer
                </button>
              </div>
            )}

            <small>PDF, taille maximale : 5 Mo.</small>
          </div>

          {/* LETTRE DE MOTIVATION */}
          <div className="form-group">
            <label htmlFor="lettreMotivation">
              Lettre de motivation (PDF) *
            </label>

            <input
              id="lettreMotivation"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleLettreChange}
              disabled={loading}
            />

            {lettreMotivation && (
              <div className="selected-file">
                <span>📄 {lettreMotivation.name}</span>

                <button
                  type="button"
                  onClick={() => {
                    setLettreMotivation(null);
                    document.getElementById("lettreMotivation").value = "";
                  }}
                  disabled={loading}
                >
                  Supprimer
                </button>
              </div>
            )}

            <small>PDF, taille maximale : 5 Mo.</small>
          </div>

          {/* MESSAGE */}
          <div className="form-group">
            <label htmlFor="message">
              Message complémentaire 
            </label>

            <textarea
              id="message"
              rows="5"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Présentez brièvement votre motivation..."
              disabled={loading}
              maxLength={1000}
            />

            <small>{message.length}/1000 caractères</small>
          </div>

          {/* BOUTONS */}
          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Envoi en cours..."
              : "Envoyer ma candidature"}
          </button>

          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate(-1)}
            disabled={loading}
          >
            Annuler
          </button>

        </form>
      </div>
    </div>
  );
}
