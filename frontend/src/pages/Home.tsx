import { Link } from "react-router-dom";
import { FileText, Sparkles, BarChart3, ArrowRight } from "lucide-react";
import { useStats } from "../hooks/useStats";
export default function Home() {
  const { data, error, refresh } = useStats();
  const values = Object.values(data?.by_category ?? {});
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-copy">
          <span className="kicker">
            <i /> MAKING CITIES BETTER, TOGETHER
          </span>
          <h2>
            Your city.
            <br />
            <em>Your voice.</em>
            <br />
            Your impact.
          </h2>
          <p>Report a local problem, see how it’s classified and follow its progress.</p>
          <div className="hero-actions">
            <Link className="btn primary" to="/report">
              Report an issue <ArrowRight size={16} />
            </Link>
            <Link className="btn ghost" to="/dashboard">
              View operations
            </Link>
          </div>
        </div>
        <div className="hero-art">
          <div className="pulse-ring" />
          <div className="city-card">
            <span>CIVIC PULSE</span>
            <strong>{data?.total.toLocaleString() ?? "—"}</strong>
            <small>reports on file</small>
            <div className="mini-bars" aria-label="Reports by category">
              {values.map((n, i) => (
                <i key={i} style={{ height: (32 * n) / Math.max(1, ...values) }} />
              ))}
            </div>
          </div>
        </div>
      </section>
      {error ? (
        <button className="btn ghost" onClick={refresh}>
          Retry loading totals
        </button>
      ) : (
        <div className="hero-stats">
          <div>
            <strong>{data?.by_status.open ?? "—"}</strong>
            <span>Open reports</span>
          </div>
          <div>
            <strong>{data?.by_status.in_progress ?? "—"}</strong>
            <span>In progress</span>
          </div>
          <div>
            <strong>{data?.resolved ?? "—"}</strong>
            <span>Issues resolved</span>
          </div>
        </div>
      )}
      <section className="features">
        <div>
          <FileText />
          <h3>Report</h3>
          <p>Tell us what needs attention in your own words.</p>
        </div>
        <div>
          <Sparkles />
          <h3>Triage</h3>
          <p>Each report gets a category, priority and summary.</p>
        </div>
        <div>
          <BarChart3 />
          <h3>Operations</h3>
          <p>Filter reports and track changes in status.</p>
        </div>
      </section>
    </div>
  );
}
