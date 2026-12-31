import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getOfferById, deleteOffer } from "../services/api";
import "./OfferDetail.css";

const formatDate = (date) => {
  const parsed = new Date(date);
  if (!date || Number.isNaN(parsed.getTime())) return "Non précisée";
  return parsed.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
};

const formatSalary = (salary) => {
  if (salary == null || salary === "") return "Non précisée";
  const numeric = Number(salary);
  return Number.isNaN(numeric) ? String(salary) : `${numeric.toLocaleString("fr-FR")} DT`;
};

export default function OfferDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth || {});

  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const canManage = user?.role === "admin" || user?.role === "recruiter";

  useEffect(() => {
    const controller = new AbortController();

    const fetchOffer = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await getOfferById(id, { signal: controller.signal });
        setOffer(res?.data?.offer || res?.data || null);
      } catch (err) {
        if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") return;
        console.error(err);
        setError(err?.response?.data?.message || "Impossible de récupérer cette offre.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    if (id) {
      fetchOffer();
    } else {
      setLoading(false);
      setError("Identifiant d'offre manquant.");
    }

    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!showDeleteModal) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !deleting) setShowDeleteModal(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showDeleteModal, deleting]);

  useEffect(() => {
    if (!error || !offer) return;
    const timer = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(timer);
  }, [error, offer]);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      setError("");
      await deleteOffer(id);
      setShowDeleteModal(false);
      navigate("/offers", { replace: true });
    } catch (err) {
      console.error("Erreur suppression :", err);
      setError(err?.response?.data?.message || "Impossible de supprimer cette offre.");
      setShowDeleteModal(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="offre offre-etat">Chargement de l’offre…</div>;
  }

  if (!offer) {
    return (
      <div className="offre offre-etat">
        <h2>Offre introuvable</h2>
        <p>{error || "Cette offre n’existe pas ou a été supprimée."}</p>
        <Link to="/offers">Retour aux offres</Link>
      </div>
    );
  }

  const requirements = Array.isArray(offer.requirements) ? offer.requirements.filter(Boolean) : [];

  const facts = [
    ["Contrat", offer.type],
    ["Lieu", offer.location],
    ["Mode de travail", offer.workMode],
    ["Expérience", offer.experience],
    ["Rémunération", formatSalary(offer.salary)],
    ["Postes", offer.numberOfPositions || 1],
    ["Date limite", formatDate(offer.deadline)],
    ["Recruteur", offer.recruiter?.name],
  ];

  return (
    <div className="offre">

      <header className="offre-entete">
        <div>
          <h1>{offer.title}</h1>
          <p>{offer.company || "Entreprise non précisée"}</p>
        </div>

        {canManage && (
          <div className="offre-actions">
            <button className="btn btn-plein" onClick={() => navigate(`/dashboard/offers/${id}/edit`)}>
              Modifier
            </button>
            <button className="btn btn-danger" onClick={() => setShowDeleteModal(true)}>
              Supprimer
            </button>
          </div>
        )}
      </header>

      <div className="offre-corps">
        <dl className="offre-fiche">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || "Non précisé"}</dd>
            </div>
          ))}
        </dl>

        <main>
          <h2>Le poste</h2>
          <p className="offre-description">{offer.description || "Aucune description disponible."}</p>

          <h2>Compétences recherchées</h2>
          {requirements.length > 0 ? (
            <ul>
              {requirements.map((skill, index) => (
                <li key={`${skill}-${index}`}>{skill}</li>
              ))}
            </ul>
          ) : (
            <p>Aucune compétence précisée.</p>
          )}
        </main>
      </div>

      {error && (
        <div className="offre-erreur" role="alert">
          {error}
          <button onClick={() => setError("")} aria-label="Fermer">×</button>
        </div>
      )}

      {showDeleteModal && (
        <div className="offre-voile" onClick={() => !deleting && setShowDeleteModal(false)}>
          <div className="offre-modale" role="dialog" aria-modal="true" aria-labelledby="titre-modale" onClick={(e) => e.stopPropagation()}>
            <h2 id="titre-modale">Supprimer cette offre ?</h2>
            <p>L’offre « {offer.title} » sera supprimée définitivement.</p>
            <div className="offre-actions">
              <button className="btn" onClick={() => setShowDeleteModal(false)} disabled={deleting}>
                Annuler
              </button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? "Suppression…" : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}