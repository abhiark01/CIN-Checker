import { Link } from "react-router-dom";
import { ArrowRight, Building2, ListChecks, Users } from "lucide-react";
import Checker from "../components/cin/Checker";

const formats = [
  ["CIN length", "21", Building2],
  ["LLPIN length", "8", Users],
  ["Batch limit", "1,000", ListChecks],
] as const;

export default function Dashboard() {
  return (
    <>
      <div>
        <h1>Overview</h1>
        <p>Check a single CIN here or use Bulk Checker for CINs and LLPINs.</p>
      </div>
      <div className="metrics">
        {formats.map(([title, value, Icon]) => (
          <section className="panel metric" key={title}>
            <span>
              <Icon size={23} />
            </span>
            <div>
              {title}
              <strong>{value}</strong>
            </div>
          </section>
        ))}
      </div>
      <Checker />
      <section className="panel">
        <div className="title">
          <h2>Check a list</h2>
          <Link to="/checker">
            Bulk Checker <ArrowRight size={16} />
          </Link>
        </div>
        <div className="p-6">
          <p>
            Paste one identifier per line. You can mix CINs and LLPINs such as
            AAA-1234. Expand a result to review decoded fields or see what to
            correct on that line.
          </p>
          <p>The public demo does not save searches to history.</p>
        </div>
      </section>
    </>
  );
}
