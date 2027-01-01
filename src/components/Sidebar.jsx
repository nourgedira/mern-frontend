import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";
import { useTheme } from "../context/ThemeContext";
import {
  LayoutDashboard,
  Home,
  BriefcaseBusiness,
  FileText,
  CalendarDays,
  Users,
  UserRound,
  Settings,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  LogIn,
  UserPlus,
  GraduationCap,
} from "lucide-react";
import "./Sidebar.css";

export default function Sidebar() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  const handleLogout = () => {
    dispatch(logout());
    close();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    isActive ? "side-link active" : "side-link";

  const renderLink = (to, Icon, label) => (
    <NavLink to={to} end={to === "/" || to === "/dashboard"} className={linkClass} onClick={close}>
      <Icon size={19} />
      <span>{label}</span>
    </NavLink>
  );

  return (
    <>
      <button className="burger" onClick={() => setOpen(!open)}>
        {open ? <X size={23} /> : <Menu size={23} />}
      </button>

      {open && <div className="sidebar-overlay" onClick={close} />}

      <aside className={open ? "sidebar open" : "sidebar"}>
        {/* LOGO */}
        <Link to="/" className="brand" onClick={close}>
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>
          <div className="brand-text">
            <span>Recruit<span className="brand-highlight">Pro</span></span>
            <small>Career Platform</small>
          </div>
        </Link>

        {/* UTILISATEUR */}
        {user && (
          <div className="side-user">
            <div className="user-avatar">
              <UserRound size={25} />
            </div>
            <div className="user-info">
              <strong>{user.name}</strong>
              <span>
                {user.role === "admin"
                  ? "Administrateur"
                  : user.role === "recruiter"
                  ? "Recruteur"
                  : "Candidat"}
              </span>
            </div>
            <span className="online-dot"></span>
          </div>
        )}

        {/* NAVIGATION */}
        <nav className="side-menu">
          <p className="side-title">MENU PRINCIPAL</p>

          {user?.role === "recruiter" ? (
            <>
              {renderLink("/", Home, "Accueil")}
              {renderLink("/offers", BriefcaseBusiness, "Offres")}
              {renderLink("/applications", Users, "Candidatures reçues")}
            </>
          ) : (
            <>
              {renderLink("/", Home, "Accueil")}
              {renderLink("/offers", BriefcaseBusiness, "Offres")}

              {user?.role === "candidate" && (
                <>
                  <p className="side-title">ESPACE CANDIDAT</p>
                  {renderLink("/my-applications", FileText, "Mes candidatures")}
                </>
              )}

              {user?.role === "admin" && (
                <>
                  <p className="side-title">ADMINISTRATION</p>
                  {renderLink("/dashboard", LayoutDashboard, "Dashboard")}
                  {renderLink("/applications", Users, "Candidatures reçues")}
                  {renderLink("/admin/users", Users, "Utilisateurs")}
                </>
              )}

              {user && (
                <>
                  <p className="side-title">MON COMPTE</p>
                  {renderLink("/profile", Settings, "Mon profil")}
                </>
              )}
            </>
          )}
        </nav>

        {/* BAS DE SIDEBAR */}
        <div className="side-bottom">
          <button className="theme-button" onClick={toggle}>
            {dark ? <Sun size={19} /> : <Moon size={19} />}
            <span>{dark ? "Mode clair" : "Mode sombre"}</span>
          </button>

          {user ? (
            <button className="logout-button" onClick={handleLogout}>
              <LogOut size={19} />
              <span>Déconnexion</span>
            </button>
          ) : (
            <>
              {renderLink("/login", LogIn, "Connexion")}
              {renderLink("/register", UserPlus, "Inscription")}
            </>
          )}

          <div className="sidebar-footer">
            <span>© 2026 RecruitPro</span>
            <span>Votre carrière commence ici.</span>
          </div>
        </div>
      </aside>
    </>
  );
}