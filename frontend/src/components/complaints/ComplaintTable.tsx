import type { Complaint, ApiContract } from "../../api/types";
import Badge from "../common/Badge";
import StatusDropdown from "./StatusDropdown";
import { relative, title } from "../../utils/formatters";
export default function ComplaintTable({
  items,
  onSelect,
  onUpdated,
  contract,
}: {
  items: Complaint[];
  onSelect: (c: Complaint) => void;
  onUpdated: (c: Complaint) => void;
  contract: ApiContract;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Complaint</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id} onClick={() => onSelect(c)}>
              <td>
                <button
                  className="record-id"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(c);
                  }}
                >
                  {c.id}
                </button>
                <span className="truncate">{c.text}</span>
              </td>
              <td>{title(c.category)}</td>
              <td>
                <Badge tone={c.priority}>{title(c.priority)}</Badge>
              </td>
              <td onClick={(e) => e.stopPropagation()}>
                <StatusDropdown complaint={c} onUpdated={onUpdated} contract={contract} />
              </td>
              <td>{relative(c.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
