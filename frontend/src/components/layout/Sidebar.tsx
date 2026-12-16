import { NavLink } from "react-router-dom";
import { Home, FilePlus2, LayoutDashboard, BarChart3, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch } from "../../api/client";
export default function Sidebar() {
  const [provider, setProvider] = useState("Checking…");
  useEffect(() => {
    let active = true;
    const check = () =>
      apiFetch<{ provider: string }>("/meta/providers")
        .then((data) => {
          if (active) setProvider(data.provider);
        })
        .catch(() => {
          if (active) setProvider("Unavailable");
        });
    check();
    const id = setInterval(check, 60000);
    return () => {
      clearInterval(id);
      active = false;
    };
  }, []);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="mobile-menu"
        aria-expanded={open}
        aria-label="Toggle menu"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <img alt="" src="/logo.svg" />
          <span>
            Civic<span>Pulse</span>
          </span>
        </div>
        <nav onClick={() => setOpen(false)}>
          <NavLink to="/" end>
            <Home />
            Overview
          </NavLink>
          <NavLink to="/report">
            <FilePlus2 />
            Report an issue
          </NavLink>
          <NavLink to="/dashboard">
            <LayoutDashboard />
            Operations
          </NavLink>
          <NavLink to="/stats">
            <BarChart3 />
            Statistics
          </NavLink>
        </nav>
        <div className="online">
          Triage provider<span>{provider}</span>
        </div>
      </aside>
    </>
  );
}
