import { getApiUrl } from "../lib/env";

type Health = { status: string; checks: { database: { status: string } } };

// Runs on the server for each request, so the browser never sees API_URL.
export async function ApiHealth() {
  const apiUrl = await getApiUrl();

  let health: Health;
  try {
    const res = await fetch(`${apiUrl}/health`, { signal: AbortSignal.timeout(5000) });
    // Don't check res.ok: a 503 still has a body that says what is wrong.
    health = await res.json();
  } catch (error) {
    console.error("API health request failed", error);
    return <p>API: unreachable</p>;
  }

  return (
    <p>
      API: {health.status} · Database: {health.checks?.database?.status ?? "unknown"}
    </p>
  );
}
