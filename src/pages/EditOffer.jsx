
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getOfferById,
  updateOffer
} from "../services/api";

import {
  BriefcaseBusiness,
  Building2,
  MapPin,
  Monitor,
  GraduationCap,
  Wallet,
  Users,
  CalendarDays,
  FileText,
  Code,
  ArrowLeft,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

import "./EditOffer.css";

const initialForm = {
  title: "",
  company: "",
  description: "",
  requirements: "",
  type: "",
  location: "",
  workMode: "",
  experience: "",
  salary: "",
  numberOfPositions: 1,
  deadline: ""
};

export default function EditOffer() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Charger les informations de l'offre
  useEffect(() => {
    const fetchOffer = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getOfferById(id);

        // Adapter selon la structure de ta réponse API
        const offer = response.data.offer || response.data;

        setForm({
          title: offer.title || "",
          company: offer.company || "",
          description: offer.description || "",

          requirements: Array.isArray(offer.requirements)
            ? offer.requirements.join("\n")
            : offer.requirements || "",

          type: offer.type || "",
          location: offer.location || "",
          workMode: offer.workMode || "",
          experience: offer.experience || "",
          salary: offer.salary ?? "",
          numberOfPositions: offer.numberOfPositions || 1,

          deadline: offer.deadline
            ? new Date(offer.deadline).toISOString().split("T")[0]
            : ""
        });

      } catch (err) {
        console.error("Erreur chargement offre :", err);

        setError(
          err.response?.data?.message ||
          "Impossible de charger les informations de cette offre."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchOffer();
  }, [id]);

  // Modifier un champ
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Enregistrer les modifications
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.title.trim() ||
      !form.company.trim() ||
      !form.description.trim() ||
      !form.location.trim()
    ) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    try {
      setSaving(true);

      const updatedData = {
        ...form,

        title: form.title.trim(),
        company: form.company.trim(),
        description: form.description.trim(),
        location: form.location.trim(),

        requirements: form.requirements
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),

        salary: form.salary === "" ? undefined : Number(form.salary),

        numberOfPositions: Number(form.numberOfPositions)
      };

      await updateOffer(id, updatedData);

      setSuccess("Votre offre a été modifiée avec succès !");

      setTimeout(() => {
        navigate("/offers");
      }, 1200);

    } catch (err) {
      console.error("Erreur modification offre :", err);

      setError(
        err.response?.data?.message ||
        "Une erreur est survenue lors de la modification."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-loading">
        <Loader2 className="edit-spinner" size={35} />
        <p>Chargement de votre offre...</p>
      </div>
    );
  }

  if (error && !form.title) {
    return (
      <div className="edit-error-page">
        <AlertCircle size={45} />
        <h2>Impossible de charger l'offre</h2>
        <p>{error}</p>

      </div>
    );
  }

  return (
    <div className="edit-offer-page">

      {/* Header */}
      <div className="edit-offer-header">

      

        <div className="edit-heading">
          <div className="edit-heading-icon">
            <BriefcaseBusiness size={27} />
          </div>

          <div>
            <h1>Modifier une offre</h1>
            <p>
              Mettez à jour les informations de votre offre d'emploi.
            </p>
          </div>
        </div>

      </div>

      {/* Formulaire */}
      <form
        className="edit-offer-form"
        onSubmit={handleSubmit}
      >

        {/* Informations générales */}
        <section className="edit-section">

          <div className="edit-section-title">
            <div className="edit-section-icon">
              <FileText size={20} />
            </div>

            <div>
              <h2>Informations générales</h2>
              <p>Les informations principales de votre offre.</p>
            </div>
          </div>

          <div className="edit-grid">

            <div className="edit-field full-width">
              <label>
                Titre du poste <span>*</span>
              </label>

              <div className="edit-input-wrapper">
                <BriefcaseBusiness size={18} />

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Ex : Développeur Full Stack"
                  required
                />
              </div>
            </div>

            <div className="edit-field">
              <label>
                Entreprise <span>*</span>
              </label>

              <div className="edit-input-wrapper">
                <Building2 size={18} />

                <input
                  type="text"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="Nom de l'entreprise"
                  required
                />
              </div>
            </div>

            <div className="edit-field">
              <label>Type d'offre</label>

              <div className="edit-input-wrapper">
                <BriefcaseBusiness size={18} />

                <input
                  type="text"
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  placeholder="Ex : Stage, CDI, CDD..."
                />
              </div>
            </div>

            <div className="edit-field">
              <label>
                Localisation <span>*</span>
              </label>

              <div className="edit-input-wrapper">
                <MapPin size={18} />

                <input
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Ex : Tunis, Sousse..."
                  required
                />
              </div>
            </div>

            <div className="edit-field">
              <label>Mode de travail</label>

              <div className="edit-input-wrapper">
                <Monitor size={18} />

                <input
                  type="text"
                  name="workMode"
                  value={form.workMode}
                  onChange={handleChange}
                  placeholder="Présentiel, Remote, Hybride..."
                />
              </div>
            </div>

            <div className="edit-field">
              <label>Expérience demandée</label>

              <div className="edit-input-wrapper">
                <GraduationCap size={18} />

                <input
                  type="text"
                  name="experience"
                  value={form.experience}
                  onChange={handleChange}
                  placeholder="Ex : Débutant, 2 ans..."
                />
              </div>
            </div>

            <div className="edit-field">
              <label>Salaire</label>

              <div className="edit-input-wrapper">
                <Wallet size={18} />

                <input
                  type="number"
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                  placeholder="Ex : 1500"
                  min="0"
                />
              </div>
            </div>

            <div className="edit-field">
              <label>Nombre de postes</label>

              <div className="edit-input-wrapper">
                <Users size={18} />

                <input
                  type="number"
                  name="numberOfPositions"
                  value={form.numberOfPositions}
                  onChange={handleChange}
                  min="1"
                />
              </div>
            </div>

            <div className="edit-field">
              <label>Date limite de candidature</label>

              <div className="edit-input-wrapper">
                <CalendarDays size={18} />

                <input
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  onChange={handleChange}
                />
              </div>
            </div>

          </div>
        </section>

        {/* Description */}
        <section className="edit-section">

          <div className="edit-section-title">
            <div className="edit-section-icon">
              <FileText size={20} />
            </div>

            <div>
              <h2>Description du poste</h2>
              <p>Présentez les missions et les responsabilités.</p>
            </div>
          </div>

          <div className="edit-field">
            <label>
              Description <span>*</span>
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Décrivez le poste, les missions et les responsabilités..."
              rows="7"
              required
            />
          </div>

        </section>

        {/* Compétences */}
        <section className="edit-section">

          <div className="edit-section-title">
            <div className="edit-section-icon">
              <Code size={20} />
            </div>

            <div>
              <h2>Compétences requises</h2>
              <p>Ajoutez les compétences recherchées.</p>
            </div>
          </div>

          <div className="edit-field">
            <label>Compétences</label>

            <textarea
              name="requirements"
              value={form.requirements}
              onChange={handleChange}
              placeholder={"React\nNode.js\nMongoDB\nJavaScript"}
              rows="5"
            />

            <small>
              Écrivez une compétence par ligne.
            </small>
          </div>

        </section>

        {/* Messages */}
        {error && (
          <div className="edit-alert edit-alert-error">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {success && (
          <div className="edit-alert edit-alert-success">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        {/* Actions */}
        <div className="edit-form-actions">

          <button
            type="button"
            className="edit-cancel-btn"
            onClick={() => navigate("/offers")}
            disabled={saving}
          >
            Annuler
          </button>

          <button
            type="submit"
            className="edit-save-btn"
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="edit-spinner" size={18} />
                Enregistrement...
              </>
            ) : (
              <>
                <Save size={18} />
                Enregistrer les modifications
              </>
            )}
          </button>

        </div>

      </form>
    </div>
  );
}
