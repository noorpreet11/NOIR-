import { useState, useEffect, useCallback } from "react";
export function useResource(url, field) {
  const [result, set] = useState({ status: "loading" });
  const [attempt, update] = useState(0);
  const retry = useCallback(() => update((a) => a + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    set({ status: "loading" });
    async function load() {
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw Error("Request failed");
        const json = await res.json();
        const data = field ? json[field] : json;
        if (!Array.isArray(data)) throw Error("Unexpected response");
        if (!controller.signal.aborted)
          set({
            data,
            provider: json.provider,
            stale: json.stale,
            fetchedAt: json.fetchedAt,
            status: data.length ? "success" : "empty",
          });
      } catch {
        if (!controller.signal.aborted) set({ status: "error" });
      }
    }
    load();
    return () => controller.abort();
  }, [url, field, attempt]);
  return { ...result, retry };
}
