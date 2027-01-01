import { speciesNameSchema } from "@/lib/species";
import { generateAvatar, stickersEnabled } from "@/server/gemini";
import { modelErrorResponse } from "@/server/errors";

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!stickersEnabled()) {
    return Response.json({ error: "Stickers are turned off." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const name = speciesNameSchema.safeParse(body?.name);
  if (!name.success) {
    return Response.json({ error: "That species name isn't valid." }, { status: 400 });
  }

  try {
    return Response.json({ avatar: await generateAvatar(name.data) });
  } catch (error) {
    return modelErrorResponse(error, "We couldn't make a sticker. Please try again.");
  }
}
