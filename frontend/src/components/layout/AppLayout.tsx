import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
const names: Record<string, string> = {
  "/": "Overview",
  "/report": "Report an issue",
  "/dashboard": "Operations dashboard",
  "/stats": "Civic statistics",
};
export default function AppLayout() {
  const l = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [l.pathname]);
  return (
    <div className="app-shell">
      <Sidebar />
      <main>
        <Topbar title={names[l.pathname] || "Page not found"} />
        <div className="page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
