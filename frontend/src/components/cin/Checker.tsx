import { useState, type FormEvent } from "react";
import { LoaderCircle, Search, Info, ArrowRight } from "lucide-react";
import { check, errorMessage } from "../../services/api";
import type { Search as Record } from "../../types/cin";
import Result from "./Result";

export default function Checker({ onSaved }: { onSaved?: () => void }) {
  const [cin, setCin] = useState("");
  const [result, setResult] = useState<Record>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  function change(value: string) {
    setCin(value);
    setResult(undefined);
    setError("");
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!cin.trim()) {
      setError("Enter a CIN to continue.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(undefined);
    try {
      const { data } = await check(cin);
      setCin(data.cin);
      setResult(data);
      onSaved?.();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className={"panel checker " + (onSaved ? "quick" : "")}>
      <form onSubmit={submit}>
        <h2>
          {onSaved ? "Quick CIN search" : "Corporate Identification Number"}
        </h2>
        <div className="controls">
          <label>
            <Search size={19} />
            <input
              aria-label="Corporate Identification Number"
              maxLength={128}
              placeholder="Enter a 21-character CIN"
              value={cin}
              disabled={loading}
              onChange={(e) => change(e.target.value)}
            />
          </label>
          <button className="primary" disabled={loading}>
            {loading ? (
              <>
                <LoaderCircle className="animate-spin" size={18} />
                Checking…
              </>
            ) : (
              <>
                Validate CIN <ArrowRight size={17} />
              </>
            )}
          </button>
          {!onSaved && (
            <button
              type="button"
              className="secondary"
              disabled={loading}
              onClick={() => change("")}
            >
              Clear
            </button>
          )}
        </div>
        <div className="hint">
          <Info size={15} />{" "}
          {onSaved
            ? "Checks format only. Company registration is not verified."
            : "Use 21 letters and digits. Spaces are removed and lowercase letters are capitalized."}
        </div>
      </form>
      <div aria-live="polite">
        {error && <p className="error">{error}</p>}
        {result && <Result item={result} />}
      </div>
    </section>
  );
}
