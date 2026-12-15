import "server-only";
import { connection } from "next/server";

// Server-side only. connection() makes Next.js read the value for each request
// instead of at build time, so one build works in every environment.
// With cacheComponents on, components that call this must be inside <Suspense>.
export async function getApiUrl(): Promise<string> {
  await connection();
  const url = process.env.API_URL;
  if (!url) throw new Error("API_URL is not set. See .env.development.example");
  return url;
}
