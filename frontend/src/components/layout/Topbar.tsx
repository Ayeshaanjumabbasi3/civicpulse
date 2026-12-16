import { Link } from "react-router-dom";
import { FilePlus2 } from "lucide-react";
export default function Topbar({ title }: { title: string }) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">CIVICPULSE / CITY OPERATIONS</p>
        <h1>{title}</h1>
      </div>
      <div className="top-actions">
        {title === "Report an issue" ? (
          <Link className="btn ghost" to="/dashboard">
            View operations
          </Link>
        ) : (
          <Link className="btn ghost" to="/report">
            <FilePlus2 size={16} />
            Report an issue
          </Link>
        )}
      </div>
    </header>
  );
}
