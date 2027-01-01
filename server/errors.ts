import "server-only";
import { ApiError } from "@google/genai";

/** Logs the real cause and sends the visitor a message they can act on. */
export function modelErrorResponse(error: unknown, fallback: string) {
  console.error(error);
  if (error instanceof ApiError && error.status === 429) {
    return Response.json(
      { error: "NatureLens is busy right now. Please try again in a minute." },
      { status: 429 },
    );
  }
  return Response.json({ error: fallback }, { status: 502 });
}
