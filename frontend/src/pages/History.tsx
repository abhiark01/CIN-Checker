import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function History() {
  return (
    <>
      <div>
        <h1>Search History</h1>
        <p>The public demo does not retain search history.</p>
      </div>
      <section className="panel">
        <div className="empty">
          <div className="papers">
            <ShieldCheck size={37} strokeWidth={1.5} />
          </div>
          <strong>Search history is off</strong>
          <p>Quick CIN searches and bulk results are only shown on the current page.</p>
          <p>To review a result after leaving the page, validate the identifier again.</p>
          <Link className="secondary mt-3 inline-flex items-center" to="/checker">
            Open Bulk Checker
          </Link>
        </div>
      </section>
    </>
  );
}
