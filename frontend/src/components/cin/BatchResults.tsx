import { useRef, useState } from "react";
import { ChevronDown, CircleCheck, CircleX, ListChecks } from "lucide-react";
import type { BatchResponse, IdentifierResult } from "../../types/identifiers";
import { Badge, CINScope } from "./Result";

const pageSize = 50;
const metrics = [
  ["total_processed", "Total processed", "total", ListChecks],
  ["valid_count", "Valid formats", "valid", CircleCheck],
  ["invalid_count", "Invalid formats", "invalid", CircleX],
] as const;

function ResultRow({ item }: { item: IdentifierResult }) {
  const { details, original_input, normalized_input } = item;
  const cin = details && "registration_number" in details ? details : null;
  const fields = (
    <>
      <span className="batch-line">
        <span className="sr-only max-[1001px]:not-sr-only">Line </span>
        {item.line_number}
      </span>
      <span className="batch-id" dir="auto">{original_input}</span>
      <span className="batch-kind">{item.identifier_type}</span>
      <span className="batch-entity">{item.entity_type}</span>
      <Badge item={item} />
    </>
  );

  return (
    <li>
      {details || original_input !== normalized_input ? (
        <details>
          <summary className="batch-row">
            {fields}
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <dl className="result batch-details">
            {original_input !== normalized_input && (
              <div className="col-span-full">
                <dt>Normalized identifier</dt><dd>{normalized_input}</dd>
              </div>
            )}
            {details && (
              <>
                <div><dt>{cin ? "Listing status in CIN" : "Listing status"}</dt><dd>{details.listing_status}</dd></div>
                <div>
                  <dt>{cin ? "State / registration jurisdiction" : "State"}</dt>
                  <dd>
                    {details.state}{cin?.state_code && ` (${cin.state_code})`}
                    {cin?.state_note && <p className="hint font-normal">{cin.state_note}</p>}
                  </dd>
                </div>
                <div><dt>Incorporation year</dt><dd>{details.incorporation_year}</dd></div>
                <div>
                  <dt>{cin ? "Company type / ownership" : "Company type"}</dt>
                  <dd>
                    {details.company_type}{cin?.company_type_code && ` (${cin.company_type_code})`}
                    {cin?.company_type_note && <p className="hint font-normal">{cin.company_type_note}</p>}
                  </dd>
                </div>
                <div><dt>Industry code</dt><dd>{details.industry_code}</dd></div>
                {cin && (
                  <div><dt>Registration number</dt><dd>{cin.registration_number}</dd></div>
                )}
              </>
            )}
          </dl>
          {cin && <div className="px-5 pb-4"><CINScope /></div>}
        </details>
      ) : (
        <div className="batch-row">{fields}</div>
      )}
      {item.errors.length > 0 && (
        <ul className="batch-errors">
          {item.errors.map((message, index) => <li key={index}>{message}</li>)}
        </ul>
      )}
    </li>
  );
}

export default function BatchResults({ batch }: { batch: BatchResponse }) {
  const [page, setPage] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);
  const pages = Math.ceil(batch.results.length / pageSize);
  const start = (page - 1) * pageSize;
  function goTo(next: number) {
    setPage(next);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <div className="metrics batch-metrics" role="status" aria-atomic="true">
        {metrics.map(([key, title, style, Icon]) => (
          <div className={"panel metric " + style} key={key}>
            <span><Icon size={23} /></span>
            <div>{title}<strong>{batch[key].toLocaleString("en-IN")}</strong></div>
          </div>
        ))}
      </div>
      <section className="panel batch-results">
        <div className="title">
          <h2 ref={heading} tabIndex={-1}>Validation results</h2>
          <span className="hint">Select a row with an arrow to see details.</span>
        </div>
        <div className="batch-row batch-head" aria-hidden="true">
          <span>Line</span><span>Original identifier</span><span>Type</span>
          <span>Entity</span><span>Status</span>
        </div>
        <ol>
          {batch.results.slice(start, start + pageSize).map((item) => (
            <ResultRow key={item.line_number} item={item} />
          ))}
        </ol>
        {pages > 1 && (
          <div className="title batch-pages">
            <button className="secondary" disabled={page === 1} onClick={() => goTo(page - 1)}>
              Previous
            </button>
            <span aria-live="polite">Page {page} of {pages}</span>
            <button className="secondary" disabled={page === pages} onClick={() => goTo(page + 1)}>
              Next
            </button>
          </div>
        )}
      </section>
    </>
  );
}
