
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Users,
  Clock,
  CheckCircle,
  Plus,
  ArrowRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const [offers, setOffers] = useState([]);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    Promise.all([
      axios.get("http://localhost:5000/api/offers?mine=true", { headers }),
      axios.get("http://localhost:5000/api/applications/recruiter", { headers })
    ])
      .then(([offersRes, appsRes]) => {
        setOffers(Array.isArray(offersRes.data)
          ? offersRes.data : offersRes.data.offers || []);

        setApplications(Array.isArray(appsRes.data)
          ? appsRes.data : appsRes.data.applications || []);
      })
      .catch(error => console.error("Dashboard:", error));
  }, []);

  const pending = applications.filter(a => a.status === "en_attente").length;
  const accepted = applications.filter(a => a.status === "retenue").length;

  const recent = [...applications]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="home-dashboard">

      <div className="home-welcome">
        <div>
          <span className="welcome-label">TABLEAU DE BORD</span>
          <h1>Bienvenue dans votre espace recruteur 👋</h1>
          <p>Gérez vos offres et suivez vos candidatures en un seul endroit.</p>
        </div>

        <button onClick={() => navigate("/offers/create")}>
          <Plus size={18} />
          Nouvelle offre
        </button>
      </div>

      <div className="home-stats">

        <div className="home-stat">
          <div className="home-stat-icon blue">
            <BriefcaseBusiness />
          </div>
          <div>
            <span>Total des offres</span>
            <h2>{offers.length}</h2>
          </div>
        </div>

        <div className="home-stat">
          <div className="home-stat-icon purple">
            <Users />
          </div>
          <div>
            <span>Candidatures reçues</span>
            <h2>{applications.length}</h2>
          </div>
        </div>

        <div className="home-stat">
          <div className="home-stat-icon orange">
            <Clock />
          </div>
          <div>
            <span>En attente</span>
            <h2>{pending}</h2>
          </div>
        </div>

        <div className="home-stat">
          <div className="home-stat-icon green">
            <CheckCircle />
          </div>
          <div>
            <span>Candidatures retenues</span>
            <h2>{accepted}</h2>
          </div>
        </div>

      </div>

      <div className="home-section">

        <div className="home-section-header">
          <div>
            <h2>Dernières candidatures</h2>
            <p>Suivez les candidatures récemment reçues.</p>
          </div>

          <button onClick={() => navigate("/applications")}>
            Voir tout <ArrowRight size={16} />
          </button>
        </div>

        <div className="home-table-wrapper">
          <table className="home-table">
            <thead>
              <tr>
                <th>Candidat</th>
                <th>Offre</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>

            <tbody>
              {recent.length > 0 ? recent.map(app => (
                <tr key={app._id}>
                  <td>
                    <div className="home-candidate">
                      <div className="home-avatar">
                        {(app.candidate?.nom || app.candidate?.name || "C")[0].toUpperCase()}
                      </div>
                      <span>
                        {app.candidate?.nom ||
                         app.candidate?.name ||
                         app.candidate?.email ||
                         "Candidat"}
                      </span>
                    </div>
                  </td>

                  <td>{app.offer?.title || "Offre"}</td>

                  <td>
                    {app.createdAt
                      ? new Date(app.createdAt).toLocaleDateString("fr-FR")
                      : "-"}
                  </td>

                  <td>
                    <span className={`home-status ${app.status}`}>
                      {app.status === "retenue"
                        ? "Retenue"
                        : app.status === "refusee"
                        ? "Refusée"
                        : "En attente"}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="home-empty">
                    Aucune candidature pour le moment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
