import { useEffect, useState } from "react";
import { useComplaints } from "../hooks/useComplaints";
import { useStats } from "../hooks/useStats";
import { useApiContract } from "../hooks/useApiContract";
import type { Complaint, ComplaintFilters as ComplaintFiltersType } from "../api/types";
import ComplaintFilters from "../components/complaints/ComplaintFilters";
import ComplaintTable from "../components/complaints/ComplaintTable";
import ComplaintCard from "../components/complaints/ComplaintCard";
import Pagination from "../components/complaints/Pagination";
import EmptyState from "../components/common/EmptyState";
import Modal from "../components/common/Modal";
import Badge from "../components/common/Badge";
import StatusDropdown from "../components/complaints/StatusDropdown";
import { title } from "../utils/formatters";
export default function Dashboard() {
  const [filters, setFilters] = useState<ComplaintFiltersType>({ page: 1, page_size: 10 }),
    [selected, setSelected] = useState<Complaint | null>(null);
  const contract = useApiContract();
  const d = useComplaints(filters);
  const stats = useStats();
  useEffect(() => {
    if (!d.loading && !d.error && d.page > 1 && !d.items.length)
      setFilters((f) => ({ ...f, page: Math.max(1, Math.ceil(d.total / d.page_size)) }));
  }, [d.loading, d.error, d.page, d.items.length, d.total, d.page_size]);
  const update = (c: Complaint) => {
    setSelected((current) => (current?.id === c.id ? c : current));
    d.refresh();
    stats.refresh();
  };
  const apiContract = contract.data;
  if (!apiContract)
    return (
      <div className="loading">
        {contract.error ? (
          <button className="btn ghost" onClick={contract.refresh}>
            Retry loading filters
          </button>
        ) : (
          "Loading API contract..."
        )}
      </div>
    );
  const counts = stats.data?.by_status;
  return (
    <div>
      <div className="dashboard-head">
        <div>
          <span className="kicker">OPERATIONS CENTER</span>
          <h2>
            See what's happening
            <br />
            <em>across your city.</em>
          </h2>
        </div>
        {stats.error ? (
          <button className="btn ghost" onClick={stats.refresh}>
            Retry totals
          </button>
        ) : (
          <div className="status-pills">
            <span>
              <i className="open" /> Open <b>{counts?.open ?? "…"}</b>
            </span>
            <span>
              <i className="progress" /> In progress <b>{counts?.in_progress ?? "…"}</b>
            </span>
            <span>
              <i className="resolved" /> Resolved <b>{counts?.resolved ?? "…"}</b>
            </span>
            <span>
              <i className="rejected" /> Rejected <b>{counts?.rejected ?? "…"}</b>
            </span>
          </div>
        )}
      </div>
      <ComplaintFilters
        filters={filters}
        contract={apiContract}
        onChange={(f) => setFilters({ ...f, page: 1 })}
        onReset={() => setFilters({ page: 1, page_size: 10 })}
      />
      {d.error ? (
        <div className="error-card" role="alert">
          <p>{d.error}</p>
          <button className="btn ghost" onClick={d.refresh}>
            Retry
          </button>
        </div>
      ) : d.loading ? (
        <div className="loading">Loading complaints…</div>
      ) : d.items.length ? (
        <>
          <ComplaintTable
            items={d.items}
            contract={apiContract}
            onSelect={setSelected}
            onUpdated={update}
          />
          <div className="mobile-list">
            {d.items.map((c) => (
              <ComplaintCard
                key={c.id}
                c={c}
                contract={apiContract}
                onSelect={setSelected}
                onUpdated={update}
              />
            ))}
          </div>
          <Pagination
            page={d.page}
            total={d.total}
            size={d.page_size}
            onPage={(p) => setFilters({ ...filters, page: p })}
          />
        </>
      ) : (
        <EmptyState onClear={() => setFilters({ page: 1, page_size: 10 })} />
      )}{" "}
      {selected && (
        <Modal onClose={() => setSelected(null)}>
          <span className="kicker">{selected.id}</span>
          <h2>{selected.text}</h2>
          <p className="location">📍 {selected.location}</p>
          <div className="detail-tags">
            <Badge>{title(selected.category)}</Badge>
            <Badge tone={selected.priority}>{title(selected.priority)}</Badge>
          </div>
          <h4>Summary · {selected.triaged_by}</h4>
          <p>{selected.ai_summary}</p>
          <p>Reported {new Date(selected.created_at).toLocaleString()}</p>
          <h4>{apiContract.transitions[selected.status].length ? "Update status" : "Final status"}</h4>
          <StatusDropdown complaint={selected} contract={apiContract} onUpdated={update} />
        </Modal>
      )}
    </div>
  );
}
