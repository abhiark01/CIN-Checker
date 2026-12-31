import { useState } from "react";
import { history } from "../services/api";
import { useLoad } from "../hooks/useLoad";
import SearchList from "../components/cin/SearchList";

export default function History() {
  const [page, setPage] = useState(1);
  const searches = useLoad(async () => (await history(page)).data, page);
  const pages = Math.ceil((searches.data?.total ?? 0) / 10);
  return (
    <>
      <div>
        <h1>Search History</h1>
        <p>
          Select a search to review its validation details. Times are local.
        </p>
      </div>
      <section className="panel">
        <SearchList {...searches} />
        {pages > 1 && (
          <div className="title">
            <button
              className="secondary"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            {page} / {pages}
            <button
              className="secondary"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </>
  );
}
