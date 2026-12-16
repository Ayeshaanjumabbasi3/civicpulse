import { useState } from "react";
import Button from "../common/Button";
import Spinner from "../common/Spinner";
import { createComplaint } from "../../api/complaints";
import { validate } from "../../utils/validation";
import type { Complaint } from "../../api/types";
import ComplaintResult from "./ComplaintResult";
export default function ComplaintForm() {
  const [text, setText] = useState(""),
    [location, setLocation] = useState(""),
    [contact, setContact] = useState(""),
    [errors, setErrors] = useState({ text: "", location: "" }),
    [loading, setLoading] = useState(false),
    [result, setResult] = useState<Complaint | null>(null),
    [apiError, setApiError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setResult(null);
    const v = validate(text, location);
    setErrors(v);
    setApiError("");
    if (v.text || v.location) return;
    setLoading(true);
    try {
      const saved = await createComplaint({
        text: text.trim(),
        location: location.trim(),
        reporter_contact: contact.trim() || undefined,
      });
      setResult(saved);
      setText("");
      setContact("");
      setLocation("");
      requestAnimationFrame(() =>
        document.querySelector(".result-card")?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
    } catch (err) {
      const x = err as { detail?: string };
      setApiError(
        x.detail || "Unable to reach CivicPulse. Your report is still here. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <form
        onChange={() => {
          setResult(null);
          setApiError("");
        }}
        className="form-card"
        onSubmit={submit}
      >
        <div className="form-heading">
          <div className="step">01</div>
          <div>
            <h2>Tell us what happened</h2>
            <p>The description and location are public. Keep personal details out of both.</p>
          </div>
        </div>
        <label>
          What happened?
          <textarea
            value={text}
            maxLength={2000}
            onChange={(e) => {
              setText(e.target.value);
              setErrors({ ...errors, text: "" });
            }}
            onBlur={() => setErrors({ ...errors, text: validate(text, location).text })}
            placeholder="Describe the issue in your own words..."
            disabled={loading}
          />
          <span className="counter">{text.length} / 2000</span>
          {errors.text && <em className="field-error">{errors.text}</em>}
        </label>
        <label>
          Location
          <input
            maxLength={200}
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setErrors({ ...errors, location: "" });
            }}
            onBlur={() => setErrors({ ...errors, location: validate(text, location).location })}
            placeholder="Street, area, landmark or sector"
            disabled={loading}
          />
          {errors.location && <em className="field-error">{errors.location}</em>}
        </label>
        <label>
          Contact <span>(optional)</span>
          <input
            maxLength={254}
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Email or phone number"
            disabled={loading}
          />
        </label>
        <Button disabled={loading}>
          {loading ? (
            <>
              <Spinner /> Analyzing your report...
            </>
          ) : (
            <>Analyze & Submit</>
          )}
        </Button>
        {loading && (
          <p className="helper">Triage can take a few seconds. Please don't close this page.</p>
        )}
        {apiError && (
          <p className="field-error" role="alert">
            {apiError}
          </p>
        )}
      </form>
      {result && <ComplaintResult complaint={result} />}
    </>
  );
}
