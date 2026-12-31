import { Link } from "react-router-dom";
import { ArrowRight, CircleCheck, CircleX, Search } from "lucide-react";
import Checker from "../components/cin/Checker";
import SearchList from "../components/cin/SearchList";
import { useLoad } from "../hooks/useLoad";
import { history, stats } from "../services/api";

const metrics = [
  ["total", "Total searches", Search],
  ["valid", "Valid formats", CircleCheck],
  ["invalid", "Invalid formats", CircleX],
] as const;

export default function Dashboard() {
  const counts = useLoad(async () => (await stats()).data, 0);
  const recent = useLoad(async () => (await history(1, 5)).data, 0);
  return (
    <>
      <div>
        <h1>Overview</h1>
        <p>Monitor your CIN searches and validation activity.</p>
      </div>
      <div className="metrics">
        {metrics.map(([key, title, Icon]) => (
          <section className={"panel metric " + key} key={key}>
            <span>
              <Icon size={23} />
            </span>
            <div>
              {title}
              <strong>
                {counts.data?.[key].toLocaleString("en-IN") ?? "—"}
              </strong>
            </div>
          </section>
        ))}
      </div>
      {counts.error && (
        <div role="alert">
          {counts.error}{" "}
          <button onClick={counts.refresh}>Retry statistics</button>
        </div>
      )}
      <Checker
        onSaved={() => {
          counts.refresh();
          recent.refresh();
        }}
      />
      <section className="panel">
        <div className="title">
          <h2>Recent searches</h2>
          <Link to="/history">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        <SearchList {...recent} />
      </section>
    </>
  );
}
