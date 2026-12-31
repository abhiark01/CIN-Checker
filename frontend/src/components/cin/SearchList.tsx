import { ChevronDown, Files, Search } from "lucide-react";
import type { HistoryPage } from "../../types/cin";
import Result, { Badge } from "./Result";

export default function SearchList({
  data,
  error,
  refresh,
}: {
  data?: HistoryPage;
  error: string;
  refresh: () => void;
}) {
  if (error)
    return (
      <div className="empty" role="alert">
        {error}
        <button className="secondary" onClick={refresh}>
          Retry
        </button>
      </div>
    );
  if (!data)
    return (
      <div className="empty" role="status">
        Loading searches…
      </div>
    );
  if (!data.items.length)
    return (
      <div className="empty">
        <div className="papers">
          <Files size={37} strokeWidth={1.5} />
          <Search size={24} />
        </div>
        <strong>No searches yet</strong>
        <p>Search for a CIN to see your results here.</p>
      </div>
    );
  return (
    <div>
      <div className="row headings">
        <span>CIN</span>
        <span>Status</span>
        <span>Searched at</span>
      </div>
      {data.items.map((item) => (
        <details key={item.id}>
          <summary className="row">
            <span className="break-all font-medium">{item.cin}</span>
            <Badge item={item} />
            <time>
              {new Date(item.searched_at).toLocaleString("en-GB", {
                dateStyle: "medium",
                timeStyle: "medium",
              })}
            </time>
            <ChevronDown size={16} />
          </summary>
          <Result item={item} />
        </details>
      ))}
    </div>
  );
}
