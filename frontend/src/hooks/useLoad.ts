import { useEffect, useState } from "react";
import { errorMessage } from "../services/api";

export function useLoad<T>(load: () => Promise<T>, key: number) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setError("");
    setData(undefined);
    load()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(errorMessage(err));
      });
    return () => {
      active = false;
    };
  }, [key, retry]);
  return { data, error, refresh: () => setRetry((n) => n + 1) };
}
