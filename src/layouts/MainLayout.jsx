import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import { useTheme } from "../context/ThemeContext";
import "./MainLayout.css";

export default function MainLayout() {
  const { dark } = useTheme();

  return (
    <div className={dark ? "app dark" : "app"}>
      <Sidebar />
      <main className="main-content">
        <div className="main-content-inner">
          <Outlet />
        </div>
      </main>
    </div>
  );
}