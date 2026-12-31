import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  getReceivedApplications,
  updateApplicationStatus,
  getApplicationInterviews,
  createInterview,
  deleteInterview,
  openApplicationFile
} from "../services/api";

import StatusBadge from "./StatusBadge";
import "./OfferApplications.css";

const getApplicationsData = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.applications)) return data.applications;
  return [];
};

const formatDate = (date) => {
  const parsed = new Date(date);
  if (!date || Number.isNaN(parsed.getTime())) return "Date inconnue";
  return parsed.toLocaleDateString("fr-FR");
};

const errorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

// ===== Une candidature = une ligne (+ une ligne de détails) =====
function ApplicationRow({ app, onStatusChange, updatingId }) {
  const [interviews, setInterviews] = useState([]);
  const [loadingInterviews, setLoadingInterviews] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [openingFile, setOpeningFile] = useState("");
  const [form, setForm] = useState({ date: "", location: "" });

  const candidate = app.candidate || {};
  const offer = app.offer || {};
  const isUpdating = updatingId === app._id;

  const handleOpenFile = async (type) => {
    if (openingFile) return;
    try {
      setOpeningFile(type);
      await openApplicationFile(app._id, type);
    } catch (error) {
      console.error(error);
      alert(errorMessage(error, "Impossible d'ouvrir le document PDF."));
    } finally {
      setOpeningFile("");
    }
  };

  const loadInterviews = useCallback(async () => {
    try {
      setLoadingInterviews(true);
      const { data } = await getApplicationInterviews(app._id);
      setInterviews(Array.isArray(data) ? data : data?.interviews || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingInterviews(false);
    }
  }, [app._id]);

  useEffect(() => {
    loadInterviews();
  }, [loadInterviews]);

  const handleSchedule = async (e) => {
    e.preventDefault();
    if (!form.date || new Date(form.date) <= new Date()) {
      alert("Veuillez choisir une date future.");
      return;
    }
    try {
      setSaving(true);
      await createInterview({
        application: app._id,
        date: new Date(form.date).toISOString(),
        location: form.location.trim()
      });
      setForm({ date: "", location: "" });
      await loadInterviews();
      alert("Entretien planifié avec succès !");
    } catch (error) {
      console.error(error);
      alert(errorMessage(error, "Impossible de planifier l'entretien."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous supprimer cet entretien ?")) return;
    try {
      setDeletingId(id);
      await deleteInterview(id);
      setInterviews((prev) => prev.filter((item) => item._id !== id));
      alert("Entretien supprimé avec succès.");
    } catch (error) {
      console.error(error);
      alert(errorMessage(error, "Impossible de supprimer cet entretien."));
    } finally {
      setDeletingId(null);
    }
  };

  const statusButton = (status, className, icon, label) => (
    <button
      type="button"
      className={className}
      title={label}
      aria-label={label}
      disabled={isUpdating || app.status === status}
      onClick={() => onStatusChange(app._id, status)}
    >
      {icon}
    </button>
  );

  const fileButton = (type, label) =>
    app[type] && (
      <button
        type="button"
        className="cv-link"
        disabled={!!openingFile}
        onClick={() => handleOpenFile(type)}
      >
        {openingFile === type ? "Ouverture..." : label}
      </button>
    );

  return (
    <>
      <tr>
        <td>
          <div className="candidate-info">
            <div className="candidate-avatar">
              {candidate.name?.charAt(0).toUpperCase() || "C"}
            </div>
            <div>
              <strong>{candidate.name || "Candidat inconnu"}</strong>
              <small>{candidate.email || "Email non disponible"}</small>
            </div>
          </div>
        </td>
        <td>
          <strong>{offer.title || "Offre inconnue"}</strong>
          <small>{offer.company || "Entreprise non renseignée"}</small>
          <small>{offer.type || "Type non renseigné"}</small>
        </td>
        <td>{formatDate(app.createdAt)}</td>
        <td>
          <div className="table-buttons">
            {fileButton("cv", "CV")}
            {fileButton("lettreMotivation", "Lettre")}
            {!app.cv && !app.lettreMotivation && <small>Aucun</small>}
          </div>
        </td>
        <td><StatusBadge status={app.status} /></td>
        <td>
          <div className="table-buttons">
            {statusButton("retenue", "btn-accept", "✓", "Retenir")}
            {statusButton("refusee", "btn-refuse", "✕", "Refuser")}
            {statusButton("en_attente", "btn-pending", "↻", "Mettre en attente")}
          </div>
        </td>
        <td>
          <button
            type="button"
            className="btn-interview"
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? "Fermer" : `Gérer (${loadingInterviews ? "…" : interviews.length})`}
          </button>
        </td>
      </tr>

      {open && (
        <tr className="details-row">
          <td colSpan={7}>
            {app.message && (
              <p className="application-message">
                <strong>Message du candidat : </strong>{app.message}
              </p>
            )}

            <div className="details-grid">
              <div>
                <h4>Entretiens planifiés</h4>
                {!loadingInterviews && interviews.length === 0 && (
                  <p className="empty-interviews">Aucun entretien planifié.</p>
                )}
                {interviews.map((interview) => (
                  <div className="interview-item" key={interview._id}>
                    <div>
                      <strong>{new Date(interview.date).toLocaleString("fr-FR")}</strong>
                      <small>{interview.location || "Lieu à préciser"}</small>
                    </div>
                    <button
                      type="button"
                      className="btn-delete-interview"
                      disabled={deletingId === interview._id}
                      onClick={() => handleDelete(interview._id)}
                    >
                      {deletingId === interview._id ? "Suppression..." : "Supprimer"}
                    </button>
                  </div>
                ))}
              </div>

              <form className="interview-form" onSubmit={handleSchedule}>
                <h4>Nouvel entretien</h4>
                <label>Date et heure</label>
                <input
                  type="datetime-local"
                  required
                  value={form.date}
                  min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                    .toISOString()
                    .slice(0, 16)}
                  onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                />
                <label>Lieu ou lien visioconférence</label>
                <input
                  type="text"
                  placeholder="Ex : Bureau RH ou Google Meet"
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                />
                <button type="submit" disabled={saving}>
                  {saving ? "Enregistrement..." : "Confirmer l'entretien"}
                </button>
              </form>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ===== Page principale =====
export default function OfferApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("tous");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await getReceivedApplications();
      setApps(getApplicationsData(res.data));
    } catch (err) {
      console.error(err);
      setError(errorMessage(err, "Impossible de charger les candidatures reçues."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleStatusChange = async (appId, status) => {
    if (updatingId) return;
    const previousApps = apps;
    const patch = (changes) =>
      setApps((list) => list.map((a) => (a._id === appId ? { ...a, ...changes } : a)));

    try {
      setUpdatingId(appId);
      setError("");
      patch({ status });
      const res = await updateApplicationStatus(appId, status);
      const updated = res.data?.application || res.data?.updatedApplication;
      if (updated) patch(updated);
      alert("Statut modifié avec succès !");
    } catch (err) {
      console.error(err);
      setApps(previousApps);
      setError(errorMessage(err, "Impossible de modifier le statut."));
      alert(errorMessage(err, "Erreur lors de la modification du statut."));
    } finally {
      setUpdatingId(null);
    }
  };

  const searchText = search.toLowerCase().trim();
  const filteredApps = apps.filter((app) => {
    const matchesSearch =
      !searchText ||
      [app.candidate?.name, app.candidate?.email, app.offer?.title, app.offer?.company]
        .some((value) => value?.toLowerCase().includes(searchText));
    return matchesSearch && (filter === "tous" || app.status === filter);
  });

  const count = (status) => apps.filter((app) => app.status === status).length;

  if (loading) {
    return <div className="applications-loading">Chargement des candidatures...</div>;
  }

  return (
    <div className="received-applications-page">
      <div className="applications-heading">
        <div>
          <Link to="/dashboard" className="back-link">← Retour au dashboard</Link>
          <h1>Candidatures reçues</h1>
          <p>Gérez les candidatures envoyées à vos offres.</p>
        </div>
        <button
          type="button"
          className="refresh-button"
          onClick={loadApplications}
          disabled={!!updatingId}
        >
          ↻ Actualiser
        </button>
      </div>

      {error && (
        <div className="applications-error">
          {error}
          <button type="button" onClick={loadApplications}>Réessayer</button>
        </div>
      )}

      <div className="application-stats">
        <div className="stat-card"><span>Total candidatures</span><strong>{apps.length}</strong></div>
        <div className="stat-card pending-stat"><span>En attente</span><strong>{count("en_attente")}</strong></div>
        <div className="stat-card accepted-stat"><span>Retenues</span><strong>{count("retenue")}</strong></div>
        <div className="stat-card refused-stat"><span>Refusées</span><strong>{count("refusee")}</strong></div>
      </div>

      <div className="application-filters">
        <input
          type="text"
          placeholder="Rechercher un candidat ou une offre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="tous">Toutes les candidatures</option>
          <option value="en_attente">En attente</option>
          <option value="retenue">Retenues</option>
          <option value="refusee">Refusées</option>
        </select>
      </div>

      {filteredApps.length === 0 ? (
        <div className="empty-applications">
          <h3>{apps.length === 0 ? "Aucune candidature reçue" : "Aucun résultat"}</h3>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="applications-table">
            <thead>
              <tr>
                {["Candidat", "Offre", "Envoyée le", "Documents", "Statut", "Actions", "Entretiens"]
                  .map((title) => <th key={title}>{title}</th>)}
              </tr>
            </thead>
            <tbody>
              {filteredApps.map((app) => (
                <ApplicationRow
                  key={app._id}
                  app={app}
                  onStatusChange={handleStatusChange}
                  updatingId={updatingId}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}