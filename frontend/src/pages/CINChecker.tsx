import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Info, ListChecks, LoaderCircle } from "lucide-react";
import BatchResults from "../components/cin/BatchResults";
import { batchErrorMessage, batchLimitError, validateBatch } from "../services/api";
import type { BatchResponse } from "../types/identifiers";

// Match the API's splitlines behaviour without trimming the submitted text.
function countEntries(input: string) {
  let count = 0;
  for (const [line] of input.matchAll(/[^\r\n\v\f\x1c-\x1e\x85\u2028\u2029]+/g)) {
    if (line.trim()) count++;
  }
  return count;
}

export default function CINChecker() {
  const [input, setInput] = useState("");
  const [batch, setBatch] = useState<BatchResponse>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const count = countEntries(input);
  const limitError = batchLimitError(input, count);

  function change(value: string) {
    setInput(value);
    setBatch(undefined);
    setError("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (loading || !count || limitError) return;
    setLoading(true);
    setBatch(undefined);
    setError("");
    try {
      const { data } = await validateBatch({ input });
      if (!Array.isArray(data?.results) || !data.results.length)
        throw new Error("Missing batch results");
      setBatch(data);
    } catch (err) {
      setError(batchErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div>
        <h1>CIN &amp; LLPIN Checker</h1>
        <p>
          Validate multiple Corporate Identification Numbers and LLP Identification Numbers in one go.
        </p>
      </div>
      <form className="panel batch-form" onSubmit={submit}>
        <div className="batch-heading">
          <h2 id="batch-label">Paste identifiers</h2>
          <span className="batch-count" aria-live="polite">
            {count.toLocaleString("en-IN")} {count === 1 ? "identifier" : "identifiers"}
          </span>
        </div>
        <p id="batch-instructions">One CIN or LLPIN per line, up to 1,000 entries.</p>
        <textarea
          ref={textarea}
          aria-labelledby="batch-label"
          aria-describedby="batch-instructions batch-error"
          aria-invalid={Boolean(limitError)}
          rows={6}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={"U01234MH2001PTC000123\nAAA-1234"}
          value={input}
          readOnly={loading}
          onChange={(event) => change(event.target.value)}
        />
        <div id="batch-error" role="alert">{limitError || error}</div>
        <div className="batch-footer">
          <div className="hint">
            <Info size={16} />
            <span>
              Format check only. We don’t verify registration or current status
              with the MCA. Bulk results aren’t saved to search history.
            </span>
          </div>
          <div className="batch-actions">
            <button
              type="button"
              className="secondary"
              disabled={loading || !input}
              onClick={() => {
                change("");
                textarea.current?.focus();
              }}
            >
              Clear
            </button>
            <button className="primary" disabled={!count || loading || Boolean(limitError)}>
              {loading ? (
                <><LoaderCircle className="animate-spin" size={17} /> Validating…</>
              ) : (
                <>Validate All <ArrowRight size={17} /></>
              )}
            </button>
          </div>
        </div>
      </form>
      {batch ? (
        <BatchResults batch={batch} />
      ) : (
        <section className="panel">
          <div className="title"><h2>Validation results</h2></div>
          <div className="empty batch-empty" role="status">
            <div className="papers">
              {loading ? <LoaderCircle className="animate-spin" size={28} /> : <ListChecks size={30} />}
            </div>
            <strong>{loading ? "Validating identifiers…" : "No results yet"}</strong>
            <p>{loading ? "Checking each line in order." : "Each line will show its format status, details and any errors."}</p>
          </div>
        </section>
      )}
    </>
  );
}
