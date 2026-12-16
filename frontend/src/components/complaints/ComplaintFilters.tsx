import type { ComplaintFilters as F, ApiContract } from "../../api/types";
import Button from "../common/Button";
export default function ComplaintFilters({
  filters,
  onChange,
  onReset,
  contract,
}: {
  filters: F;
  onChange: (f: F) => void;
  onReset: () => void;
  contract: ApiContract;
}) {
  return (
    <div className="filters">
      <select
        aria-label="Filter by category"
        value={filters.category || ""}
        onChange={(e) =>
          onChange({ ...filters, category: (e.target.value || undefined) as F["category"] })
        }
      >
        <option value="">All categories</option>
        {contract.categories.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter by priority"
        value={filters.priority || ""}
        onChange={(e) =>
          onChange({ ...filters, priority: (e.target.value || undefined) as F["priority"] })
        }
      >
        <option value="">All priorities</option>
        {contract.priorities.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter by status"
        value={filters.status || ""}
        onChange={(e) => onChange({ ...filters, status: (e.target.value || undefined) as F["status"] })}
      >
        <option value="">All statuses</option>
        {contract.statuses.map((x) => (
          <option key={x} value={x}>
            {x.replace("_", " ")}
          </option>
        ))}
      </select>
      <Button variant="ghost" onClick={onReset}>
        Reset filters
      </Button>
    </div>
  );
}
