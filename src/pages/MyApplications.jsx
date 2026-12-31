import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyApplications, withdrawApplication } from "../services/api";
import StatusBadge from "./StatusBadge";
import "./MyApplications.css";

const getFileUrl = (file) =>
  !file ? "" : typeof file === "string" ? file : file.url || file.path || file.secure_url || "";

const formatDate = (date) => {
  const d = new Date(date);
  if (!date || Number.isNaN(d.getTime())) return "Date non renseignée";
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
};

const TABS = [["tous", "Toutes"], ["en_attente", "En attente"], ["retenue", "Retenues"], ["refusee", "Refusées"]];

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [filter, setFilter] = useState("tous");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await getMyApplications();
      setApps(Array.isArray(data) ? data : data?.applications || data?.data || []);
    } catch (err) {
      console.error("Erreur chargement :", err.response?.data || err);
      setError(err.response?.data?.message || "Impossible de charger vos candidatures.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadApplications(); }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setModal(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleWithdraw = async (id) => {
    if (!window.confirm("Voulez-vous vraiment retirer cette candidature ?")) return;
    try {
      setWithdrawingId(id);
      await withdrawApplication(id);
      setApps((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error("Erreur retrait :", err.response?.data || err);
      alert(err.response?.data?.message || "Erreur lors du retrait de la candidature.");
    } finally {
      setWithdrawingId(null);
    }
  };

  if (loading) return <div className="mc mc-vide">Chargement de vos candidatures...</div>;

  const list = apps.filter((a) => {
    const text = `${a.offer?.company || ""} ${a.offer?.title || ""}`.toLowerCase();
    return text.includes(search.toLowerCase().trim()) && (filter === "tous" || a.status === filter);
  });

  return (
    <div className="mc">
      <header className="mc-entete">
        <div>
          <h1>Mes candidatures</h1>
          <p>Suivez vos demandes et vos documents.</p>
        </div>
        <Link to="/offers" className="mc-btn">Découvrir les offres</Link>
      </header>

      {error && (
        <div className="mc-erreur" role="alert">
          {error} <button className="mc-btn" onClick={loadApplications}>Réessayer</button>
        </div>
      )}

      <div className="mc-barre">
        <div className="mc-onglets">
          {TABS.map(([value, label]) => (
            <button key={value} className={filter === value ? "actif" : ""} onClick={() => setFilter(value)}>
              {label} <b>{value === "tous" ? apps.length : apps.filter((a) => a.status === value).length}</b>
            </button>
          ))}
        </div>
        <input type="search" aria-label="Rechercher" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {list.length === 0 ? (
        <div className="mc-panneau mc-vide">
          <h2>{apps.length ? "Aucun résultat" : "Vous n’avez pas encore postulé"}</h2>
        </div>
      ) : (
        <div className="mc-tableau">
          <table>
            <thead>
              <tr>
                <th>Offre</th><th>Contrat</th><th>Date</th><th>Statut</th><th>Documents</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => {
                const title = a.offer?.title || "Offre inconnue";
                const cvUrl = getFileUrl(a.cv);
                const letter = a.lettreMotivation || a.motivationLetter || a.message || "";
                return (
                  <tr key={a._id}>
                    <td className="mc-offre">
                      <strong title={title}>{title}</strong>
                      <span>{a.offer?.company || "Entreprise"}</span>
                    </td>
                    <td>{a.offer?.type || "Non renseigné"}</td>
                    <td>{formatDate(a.createdAt)}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td>
                      <div className="mc-actions">
                        <button className="mc-btn" disabled={!cvUrl} onClick={() => setModal({ type: "cv", title, content: cvUrl })}>CV</button>
                        <button className="mc-btn" disabled={!letter} onClick={() => setModal({ type: "lettre", title, content: letter })}>Lettre</button>
                      </div>
                    </td>
                    <td>
                      <div className="mc-actions">
                        {a.offer?._id && <Link to={`/offers/${a.offer._id}`} className="mc-btn mc-plein">Voir</Link>}
                        {a.status !== "refusee" && a.status !== "retenue" && (
                          <button className="mc-btn mc-danger" disabled={withdrawingId === a._id} onClick={() => handleWithdraw(a._id)}>
                            {withdrawingId === a._id ? "Retrait..." : "Retirer"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="mc-voile" onMouseDown={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className={`mc-modale ${modal.type}`} role="dialog" aria-modal="true">
            <div className="mc-titre">
              <h2>{modal.type === "cv" ? "Mon CV" : "Lettre de motivation"}</h2>
              <div className="mc-actions">
                {modal.type === "cv" && <a className="mc-btn" href={modal.content} target="_blank" rel="noopener noreferrer">Ouvrir</a>}
                <button className="mc-btn" onClick={() => setModal(null)}>Fermer</button>
              </div>
            </div>
            {modal.type === "cv"
              ? <iframe src={modal.content} title="CV" />
              : <p className="mc-lettre">{modal.content}</p>}
          </div>
        </div>
      )}
    </div>
  );
}