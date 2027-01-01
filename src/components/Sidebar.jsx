import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";
import { useTheme } from "../context/ThemeContext";
import {
  BriefcaseBusiness,
  Users,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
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
    <NavLink
      to={to}
      className={linkClass}
      onClick={close}
    >
      <Icon size={19} />
      <span>{label}</span>
    </NavLink>
  );

  return (
    <>
      <button className="burger" onClick={() => setOpen(!open)}>
        {open ? <X size={23} /> : <Menu size={23} />}
      </button>

      {open && (
        <div className="sidebar-overlay" onClick={close} />
      )}

      <aside className={open ? "sidebar open" : "sidebar"}>
        {/* LOGO */}
        <Link to="/offers" className="brand" onClick={close}>
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>

          <div className="brand-text">
            <span>
              Recruit<span className="brand-highlight">Pro</span>
            </span>
            <small>Career Platform</small>
          </div>
        </Link>

        {/* UTILISATEUR */}
        {user && (
          <div className="side-user">
            <div className="user-avatar">
              <Users size={25} />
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

          {renderLink("/offers", BriefcaseBusiness, "Offres")}

          {renderLink(
            "/applications",
            Users,
            "Candidatures reçues"
          )}
        </nav>

        {/* BAS DE SIDEBAR */}
        <div className="side-bottom">
          <button className="theme-button" onClick={toggle}>
            {dark ? <Sun size={19} /> : <Moon size={19} />}
            <span>{dark ? "Mode clair" : "Mode sombre"}</span>
          </button>

          {user && (
            <button className="logout-button" onClick={handleLogout}>
              <LogOut size={19} />
              <span>Déconnexion</span>
            </button>
          )}

          <div className="sidebar-footer">
            <span>© 2027 RecruitPro</span>
            <span>Votre carrière commence ici.</span>
          </div>
        </div>
      </aside>
    </>
  );
}