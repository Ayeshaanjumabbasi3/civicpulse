import { useStats } from "../hooks/useStats";
import StatCard from "../components/stats/StatCard";
import CategoryChart from "../components/stats/CategoryChart";
import PriorityChart from "../components/stats/PriorityChart";
import CacheStatus from "../components/stats/CacheStatus";
export default function Statistics() {
  const { data, loading, error, refresh } = useStats();
  if (error)
    return (
      <div className="error-card" role="alert">
        <p>{error}</p>
        <button className="btn ghost" onClick={refresh}>
          Retry
        </button>
      </div>
    );
  if (loading || !data) return <div className="loading">Loading statistics...</div>;
  return (
    <div>
      <div className="dashboard-head">
        <div>
          <span className="kicker">THE BIG PICTURE</span>
          <h2>
            Understand the pulse
            <br />
            <em>of your community.</em>
          </h2>
        </div>
        <div className="stats-refresh">
          <CacheStatus state={data._cache} />
          <button className="btn ghost" onClick={refresh}>
            Refresh
          </button>
        </div>
      </div>
      <div className="stat-grid">
        <StatCard label="Total reports" value={data.total} accent="teal" />
        <StatCard label="High priority" value={data.by_priority.high} accent="red" />
        <StatCard label="Resolved" value={data.resolved} accent="purple" />
      </div>
      <div className="charts">
        <CategoryChart data={data.by_category} />
        <PriorityChart data={data.by_priority} />
      </div>
    </div>
  );
}
