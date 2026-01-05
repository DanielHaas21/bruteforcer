import type { CrackRequest, CrackResponse } from "../types/Crack";

// Use VITE_API_URL if provided, fallback to localhost:3001 for dev
const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

/**
 * Crack the given hashes using the backend API.
 * @param req 
 * @returns 
 */
export async function crackHashes(
  req: CrackRequest
): Promise<Record<string, string>> {
  const res = await fetch(`${API_BASE}/crack`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = (data && (data.error ?? data.message)) || "Server error";
    throw new Error(msg);
  }

  const dataTyped: CrackResponse = data;
  return dataTyped.cracked ?? {};
}
