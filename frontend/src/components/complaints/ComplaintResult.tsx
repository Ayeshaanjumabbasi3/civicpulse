import type { Complaint } from "../../api/types";
import Badge from "../common/Badge";
import { title } from "../../utils/formatters";
const icons: any = {
  water: "💧",
  electricity: "⚡",
  sanitation: "♻️",
  roads: "🛣️",
  streetlights: "💡",
  other: "•",
};
export default function ComplaintResult({ complaint }: { complaint: Complaint }) {
  return (
    <section role="status" className="result-card">
      <div className="success">
        <span>✓</span>
        <div>
          <strong>Report submitted.</strong>
          <small>You can now track this report in Operations.</small>
        </div>
      </div>
      <div className="result-grid">
        <div>
          <label>Category</label>
          <strong>
            {icons[complaint.category]} {title(complaint.category)}
          </strong>
        </div>
        <div>
          <label>Priority</label>
          <Badge tone={complaint.priority}>
            {complaint.priority === "high" ? "🔴" : complaint.priority === "normal" ? "🟡" : "🟢"}{" "}
            {title(complaint.priority)}
          </Badge>
        </div>
        <div className="summary">
          <label>Summary</label>
          <q>{complaint.ai_summary}</q>
        </div>
      </div>
      <div className="result-foot">
        <span>
          Triaged by <b>{complaint.triaged_by}</b>
        </span>
        <span>
          Complaint ID <b>{complaint.id}</b>
        </span>
      </div>
    </section>
  );
}
