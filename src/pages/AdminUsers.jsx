
import { useEffect, useState } from "react";
import { getUsers, deleteUser } from "../services/api";
import {
  Search,
  Users,
  UserCheck,
  ShieldCheck,
  Trash2,
  RefreshCw,
  Mail,
  CalendarDays,
  BriefcaseBusiness,
  UserRound,
} from "lucide-react";

import "./AdminUsers.css";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getUsers();

      const data = Array.isArray(res.data)
        ? res.data
        : res.data.users || [];

      setUsers(data);
    } catch (err) {
      console.error("Erreur utilisateurs :", err);
      setError("Impossible de charger les utilisateurs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) {
      return;
    }

    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la suppression.");
    }
  };

  const filteredUsers = users.filter((user) => {
    const value = search.toLowerCase();

    const matchesSearch =
      user.name?.toLowerCase().includes(value) ||
      user.email?.toLowerCase().includes(value);

    const matchesRole =
      filterRole === "all" || user.role === filterRole;

    return matchesSearch && matchesRole;
  });

  const admins = users.filter((u) => u.role === "admin").length;
  const recruiters = users.filter((u) => u.role === "recruiter").length;
  const candidates = users.filter((u) => u.role === "candidate").length;

  const getRoleIcon = (role) => {
    if (role === "admin") return <ShieldCheck size={15} />;
    if (role === "recruiter") return <BriefcaseBusiness size={15} />;
    return <UserRound size={15} />;
  };

  return (
    <div className="users-page">

      {/* HEADER */}
      <div className="users-header">
        <div>
          <span className="users-eyebrow">ADMINISTRATION</span>
          <h1>Gestion des utilisateurs</h1>
          <p>Gérez les comptes et les accès de votre plateforme.</p>
        </div>

        <button className="refresh-btn" onClick={loadUsers}>
          <RefreshCw size={17} />
          Actualiser
        </button>
      </div>

      {/* STATISTICS */}
      <div className="users-stats">

        <div className="stat-card">
          <div className="stat-icon purple">
            <Users size={23} />
          </div>
          <div>
            <span>Total utilisateurs</span>
            <h2>{users.length}</h2>
            <small>Comptes enregistrés</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <ShieldCheck size={23} />
          </div>
          <div>
            <span>Administrateurs</span>
            <h2>{admins}</h2>
            <small>Accès administration</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <BriefcaseBusiness size={23} />
          </div>
          <div>
            <span>Recruteurs</span>
            <h2>{recruiters}</h2>
            <small>Comptes recruteurs</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <UserCheck size={23} />
          </div>
          <div>
            <span>Candidats</span>
            <h2>{candidates}</h2>
            <small>Comptes candidats</small>
          </div>
        </div>

      </div>

      {/* TABLE */}
      <div className="users-table-card">

        <div className="table-heading">
          <div>
            <h2>Liste des utilisateurs</h2>
            <p>{filteredUsers.length} utilisateur(s) trouvé(s)</p>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="users-toolbar">

          <div className="users-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Rechercher par nom ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
          >
            <option value="all">Tous les rôles</option>
            <option value="admin">Administrateurs</option>
            <option value="recruiter">Recruteurs</option>
            <option value="candidate">Candidats</option>
          </select>

        </div>

        {loading ? (
          <div className="users-message">
            Chargement des utilisateurs...
          </div>
        ) : error ? (
          <div className="users-message error-message">
            {error}
            <button onClick={loadUsers}>Réessayer</button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-message">
            Aucun utilisateur trouvé.
          </div>
        ) : (

          <div className="table-responsive">
            <table className="users-table">

              <thead>
                <tr>
                  <th>UTILISATEUR</th>
                  <th>EMAIL</th>
                  <th>RÔLE</th>
                  <th>IDENTIFIANT</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id || user.id}>

                    <td>
                      <div className="user-info">
                        <div className="user-avatar">
                          {user.name?.charAt(0).toUpperCase() || "U"}
                        </div>

                        <div>
                          <strong>{user.name}</strong>
                          <small>Utilisateur</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="user-email">
                        <Mail size={15} />
                        {user.email}
                      </div>
                    </td>

                    <td>
                      <span className={`role-badge ${user.role}`}>
                        {getRoleIcon(user.role)}
                        {user.role === "admin"
                          ? "Administrateur"
                          : user.role === "recruiter"
                          ? "Recruteur"
                          : "Candidat"}
                      </span>
                    </td>

                    <td className="user-id">
                      {(user._id || user.id || "").toString().slice(-8)}
                    </td>

                    <td>
                      {user.role !== "admin" ? (
                        <button
                          className="delete-user-btn"
                          title="Supprimer"
                          onClick={() => handleDelete(user._id || user.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      ) : (
                        <span className="protected-label">
                          <ShieldCheck size={16} />
                          Protégé
                        </span>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>

      <div className="users-footer">
        <span>RecrutPro – Administration</span>
        <span>Gestion sécurisée des comptes</span>
      </div>

    </div>
  );
}
