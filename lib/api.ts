import type { Species } from "./species";

/** An error whose message is written for the visitor. */
export class RequestError extends Error {}

async function post<T>(url: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, method: "POST" });
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new RequestError("We couldn't reach NatureLens. Check your connection and try again.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    throw new RequestError(body?.error ?? "Something went wrong. Please try again.");
  }
  return body;
}

export async function requestIdentification(photo: Blob, signal: AbortSignal) {
  const form = new FormData();
  form.append("photo", photo, "photo.jpg");
  return (await post<{ species: Species }>("/api/identify", { body: form, signal })).species;
}

export async function requestAvatar(name: string, signal: AbortSignal) {
  return (
    await post<{ avatar: string }>("/api/avatar", {
      body: JSON.stringify({ name }),
      headers: { "Content-Type": "application/json" },
      signal,
    })
  ).avatar;
}
