
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";

import { getOffers, createOffer } from "../services/api";

import OfferCard from "./OfferCard";
import "./Offers.css";

import {
  BriefcaseBusiness,
  GraduationCap,
  UserRound,
  Search,
  X,
  Plus,
  CheckCircle2,
  AlertCircle,
  Sparkles
} from "lucide-react";

const initialForm = {
  title: "",
  company: "",
  description: "",
  requirements: "",
  type: "Stage",
  location: "",
  workMode: "Présentiel",
  experience: "Débutant",
  salary: "",
  numberOfPositions: "1",
  deadline: ""
};

const CONTRACT_TYPES = ["Stage", "PFE", "CDI", "CDD"];

export default function Offers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();

  const user = useSelector((state) => state.auth.user);

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState(initialForm);

  const search = searchParams.get("search") || "";
  const type = searchParams.get("type") || "";

  const isRecruiter = user?.role === "recruiter";
  const isAdmin = user?.role === "admin";

  const canCreateOffer = isRecruiter || isAdmin;

  // Date minimale : aujourd'hui
  const today = new Date();

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  // Transformation des compétences en tableau
  const skills = form.requirements
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  // ==========================================
  // RÉCUPÉRER LES OFFRES
  // ==========================================

  const loadOffers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        search,
        type
      };

      // Le recruteur récupère uniquement ses offres
      if (isRecruiter) {
        params.mine = true;
      }

      // L'étudiant et l'admin récupèrent toutes les offres
      const res = await getOffers(params);

      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.offers || [];

      setOffers(data);

    } catch (err) {
      console.error("Erreur chargement offres :", err);

      setError(
        err.response?.data?.message ||
        "Impossible de charger les offres."
      );

      setOffers([]);

    } finally {
      setLoading(false);
    }
  }, [search, type, isRecruiter]);

  useEffect(() => {
    loadOffers();
  }, [loadOffers]);

  // ==========================================
  // GESTION DE LA MODALE
  // ==========================================

  useEffect(() => {
    if (!showModal) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape" && !saving) {
        setShowModal(false);
        setFormError("");
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showModal, saving]);

  // ==========================================
  // STATISTIQUES
  // ==========================================

  const totalOffers = offers.length;

  const totalPFE = offers.filter(
    (offer) => offer.type === "PFE"
  ).length;

  const totalStage = offers.filter(
    (offer) => offer.type === "Stage"
  ).length;

  // ==========================================
  // GESTION DU FORMULAIRE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const openModal = () => {
    setForm(initialForm);
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setFormError("");
  };

  // ==========================================
  // CRÉER UNE OFFRE
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setFormError("");

    if (
      !form.title.trim() ||
      !form.company.trim() ||
      !form.description.trim() ||
      !form.requirements.trim() ||
      !form.location.trim() ||
      !form.deadline
    ) {
      setFormError(
        "Veuillez remplir tous les champs obligatoires."
      );
      return;
    }

    if (form.deadline < minDate) {
      setFormError(
        "La date limite doit être aujourd'hui ou dans le futur."
      );
      return;
    }

    if (
      form.salary !== "" &&
      (
        !Number.isFinite(Number(form.salary)) ||
        Number(form.salary) < 0
      )
    ) {
      setFormError("Veuillez saisir un salaire valide.");
      return;
    }

    if (
      !Number.isInteger(Number(form.numberOfPositions)) ||
      Number(form.numberOfPositions) < 1
    ) {
      setFormError(
        "Le nombre de postes doit être au minimum 1."
      );
      return;
    }

    try {
      setSaving(true);

      await createOffer({
        title: form.title.trim(),
        company: form.company.trim(),
        description: form.description.trim(),
        requirements: skills,
        type: form.type,
        location: form.location.trim(),
        workMode: form.workMode,
        experience: form.experience,
        salary:
          form.salary === ""
            ? null
            : Number(form.salary),
        numberOfPositions: Number(form.numberOfPositions),
        deadline: form.deadline
      });

      setShowModal(false);
      setForm(initialForm);
      setFormError("");

      // Actualiser les offres après création
      await loadOffers();

    } catch (err) {
      console.error("Erreur création offre :", err);

      setFormError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Erreur lors de la création de l'offre."
      );

    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // FILTRES
  // ==========================================

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams);

    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  // ==========================================
  // TITRE SELON LE RÔLE
  // ==========================================

  const pageTitle = isRecruiter
    ? "Mes opportunités"
    : "Opportunités disponibles";

  const pageDescription = isRecruiter
    ? "Retrouvez et gérez toutes les offres que vous avez publiées."
    : "Explorez les offres actives et trouvez l'opportunité qui vous correspond.";

  // ==========================================
  // AFFICHAGE
  // ==========================================

  return (
    <div className="offers-page">

      {/* HEADER */}
      <header className="offers-header">

        <div className="offers-header-top">

          <div className="offers-header-copy">

            <span className="offers-kicker">
              <Sparkles size={14} />
              Catalogue des opportunités
            </span>

            <h1>{pageTitle}</h1>

            <p>{pageDescription}</p>

          </div>

          {canCreateOffer && (
            <button
              type="button"
              className="add-offer-btn"
              onClick={openModal}
            >
              <Plus size={18} />
              Publier une offre
            </button>
          )}

        </div>

        {/* STATISTIQUES */}
        <section
          className="offers-summary"
          aria-label="Statistiques des offres"
        >

          <div className="summary-card">

            <div className="summary-icon">
              <BriefcaseBusiness size={20} />
            </div>

            <div className="summary-info">
              <strong>{totalOffers}</strong>
              <span>
                {isRecruiter ? "Mes offres" : "Offres disponibles"}
              </span>
            </div>

          </div>

          <div className="summary-card">

            <div className="summary-icon summary-icon--violet">
              <GraduationCap size={20} />
            </div>

            <div className="summary-info">
              <strong>{totalPFE}</strong>
              <span>Sujets PFE</span>
            </div>

          </div>

          <div className="summary-card">

            <div className="summary-icon summary-icon--mint">
              <UserRound size={20} />
            </div>

            <div className="summary-info">
              <strong>{totalStage}</strong>
              <span>Offres de stage</span>
            </div>

          </div>

        </section>

      </header>

      {/* RECHERCHE ET FILTRES */}
      <section
        className="offers-toolbar-card"
        aria-label="Recherche et filtres"
      >

        <div className="offers-toolbar">

          <div className="offers-search">

            <Search className="search-icon" size={18} />

            <input
              type="text"
              placeholder="Rechercher un poste, une entreprise, une ville..."
              value={search}
              onChange={(e) =>
                updateParam("search", e.target.value)
              }
            />

            {search && (
              <button
                type="button"
                className="clear-search"
                onClick={() =>
                  updateParam("search", "")
                }
                aria-label="Effacer la recherche"
              >
                <X size={15} />
              </button>
            )}

          </div>

          <select
            className="offers-type-filter"
            value={type}
            onChange={(e) =>
              updateParam("type", e.target.value)
            }
            aria-label="Filtrer par type de contrat"
          >

            <option value="">Tous les contrats</option>

            {CONTRACT_TYPES.map((contract) => (
              <option key={contract} value={contract}>
                {contract}
              </option>
            ))}

          </select>

        </div>

        {/* FILTRES RAPIDES */}
        <div
          className="offers-filter-pills"
          role="group"
          aria-label="Filtres rapides"
        >

          <button
            type="button"
            className={`filter-pill ${type === "" ? "is-active" : ""}`}
            onClick={() => updateParam("type", "")}
          >
            Tout
          </button>

          {CONTRACT_TYPES.map((contract) => (
            <button
              key={contract}
              type="button"
              className={`filter-pill ${
                type === contract ? "is-active" : ""
              }`}
              onClick={() =>
                updateParam(
                  "type",
                  type === contract ? "" : contract
                )
              }
            >
              {contract}
            </button>
          ))}

        </div>

      </section>

      {/* RÉSULTATS */}
      <div className="offers-results">

        <span>
          <strong>{offers.length}</strong>{" "}
          {offers.length > 1
            ? "opportunités trouvées"
            : "opportunité trouvée"}
        </span>

        <span className="offers-live">
          <i />
          Données actualisées
        </span>

      </div>

      {/* LISTE DES OFFRES */}
      <section className="offers-main">

        {loading ? (

          <div className="offers-state">

            <div className="offers-spinner" />

            <h3>Chargement des opportunités</h3>

            <p>
              Préparation des offres correspondantes à votre recherche.
            </p>

          </div>

        ) : error ? (

          <div className="offers-state offers-error">

            <div className="state-icon">
              <AlertCircle size={24} />
            </div>

            <h3>Une erreur est survenue</h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={loadOffers}
            >
              Réessayer
            </button>

          </div>

        ) : offers.length === 0 ? (

          <div className="offers-state">

            <div className="state-icon">
              <Search size={24} />
            </div>

            <h3>
              {isRecruiter
                ? "Vous n'avez pas encore publié d'offre"
                : "Aucune offre trouvée"}
            </h3>

            <p>
              {isRecruiter
                ? "Commencez à publier vos opportunités pour attirer des candidats."
                : "Aucun poste ne correspond à vos critères actuels. Essayez de modifier vos filtres."}
            </p>

            {isRecruiter ? (
              <button
                type="button"
                onClick={openModal}
              >
                <Plus size={17} />
                Publier ma première offre
              </button>
            ) : (
              <button
                type="button"
                onClick={clearFilters}
              >
                Effacer les filtres
              </button>
            )}

          </div>

        ) : (

          <div className="offers-list">

            {offers.map((offer) => (
              <OfferCard
                key={offer._id}
                offer={offer}
              />
            ))}

          </div>

        )}

      </section>

      {/* MODALE DE CRÉATION */}
      {showModal && (

        <div
          className="offer-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >

          <div
            className="offer-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-modal-title"
          >

            {/* HEADER MODALE */}
            <div className="offer-modal-header">

              <div>

                <span className="offers-kicker">
                  Espace recruteur
                </span>

                <h2 id="offer-modal-title">
                  Créer une opportunité
                </h2>

                <p>
                  Renseignez les informations clés pour publier l'offre.
                </p>

              </div>

              <button
                type="button"
                className="offer-close-btn"
                onClick={closeModal}
                disabled={saving}
                aria-label="Fermer"
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              {/* SECTION 1 */}
              <div className="offer-form-section">

                <div className="form-section-title">

                  <span>01</span>

                  <div>
                    <h3>Informations générales</h3>
                    <p>Intitulé, organisation et modalités du poste.</p>
                  </div>

                </div>

                <div className="offer-form-grid">

                  <div className="offer-form-group">

                    <label>
                      Titre du poste <b>*</b>
                    </label>

                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="Ex : Développeur Full Stack"
                      maxLength={120}
                      required
                    />

                  </div>

                  <div className="offer-form-group">

                    <label>
                      Entreprise <b>*</b>
                    </label>

                    <input
                      name="company"
                      value={form.company}
                      onChange={handleChange}
                      placeholder="Nom de l'entreprise"
                      required
                    />

                  </div>

                  <div className="offer-form-group">

                    <label>
                      Type de contrat <b>*</b>
                    </label>

                    <select
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                    >
                      {CONTRACT_TYPES.map((contract) => (
                        <option key={contract} value={contract}>
                          {contract}
                        </option>
                      ))}
                    </select>

                  </div>

                  <div className="offer-form-group">

                    <label>
                      Localisation <b>*</b>
                    </label>

                    <input
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="Ex : Sousse, Tunis..."
                      required
                    />

                  </div>

                  <div className="offer-form-group">

                    <label>
                      Mode de travail <b>*</b>
                    </label>

                    <select
                      name="workMode"
                      value={form.workMode}
                      onChange={handleChange}
                    >
                      <option value="Présentiel">Présentiel</option>
                      <option value="Hybride">Hybride</option>
                      <option value="Télétravail">Télétravail</option>
                    </select>

                  </div>

                  <div className="offer-form-group">

                    <label>Expérience demandée</label>

                    <select
                      name="experience"
                      value={form.experience}
                      onChange={handleChange}
                    >
                      <option value="Débutant">Débutant</option>
                      <option value="1-2 ans">1 à 2 ans</option>
                      <option value="3-5 ans">3 à 5 ans</option>
                      <option value="Plus de 5 ans">Plus de 5 ans</option>
                    </select>

                  </div>

                </div>

              </div>

              {/* SECTION 2 */}
              <div className="offer-form-section">

                <div className="form-section-title">

                  <span>02</span>

                  <div>
                    <h3>Détails de recrutement</h3>
                    <p>Rémunération, volume, échéance et compétences.</p>
                  </div>

                </div>

                <div className="offer-form-grid">

                  <div className="offer-form-group">

                    <label>Salaire proposé (DT)</label>

                    <input
                      type="number"
                      name="salary"
                      min="0"
                      value={form.salary}
                      onChange={handleChange}
                      placeholder="Ex : 1500"
                    />

                  </div>

                  <div className="offer-form-group">

                    <label>
                      Nombre de postes <b>*</b>
                    </label>

                    <input
                      type="number"
                      name="numberOfPositions"
                      min="1"
                      value={form.numberOfPositions}
                      onChange={handleChange}
                      required
                    />

                  </div>

                  <div className="offer-form-group full-width">

                    <label>
                      Date limite de candidature <b>*</b>
                    </label>

                    <input
                      type="date"
                      name="deadline"
                      min={minDate}
                      value={form.deadline}
                      onChange={handleChange}
                      required
                    />

                  </div>

                  <div className="offer-form-group full-width">

                    <label>
                      Compétences requises <b>*</b>
                    </label>

                    <textarea
                      name="requirements"
                      placeholder="React, Node.js, MongoDB, Git..."
                      value={form.requirements}
                      onChange={handleChange}
                      rows="3"
                      required
                    />

                    <small>
                      Séparez les compétences par des virgules.
                    </small>

                    {skills.length > 0 && (

                      <div className="skills-preview">

                        {skills.map((skill, index) => (
                          <span key={`${skill}-${index}`}>
                            {skill}
                          </span>
                        ))}

                      </div>

                    )}

                  </div>

                </div>

              </div>

              {/* SECTION 3 */}
              <div className="offer-form-section">

                <div className="form-section-title">

                  <span>03</span>

                  <div>
                    <h3>Description de l'offre</h3>
                    <p>Missions principales, contexte et attentes.</p>
                  </div>

                </div>

                <div className="offer-form-group">

                  <label>
                    Description détaillée <b>*</b>
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Présentez les missions, les responsabilités et les objectifs du poste..."
                    rows="5"
                    required
                  />

                </div>

              </div>

              {/* ERREUR FORMULAIRE */}
              {formError && (

                <div className="offer-form-error">

                  <AlertCircle size={18} />

                  {formError}

                </div>

              )}

              {/* ACTIONS */}
              <div className="offer-modal-actions">

                <button
                  type="button"
                  className="offer-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="offer-submit-btn"
                  disabled={saving}
                >

                  {saving ? (
                    "Publication en cours..."
                  ) : (
                    <>
                      <CheckCircle2 size={17} />
                      Publier l'offre
                    </>
                  )}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}
