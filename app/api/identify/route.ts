import { identifySpecies } from "@/server/gemini";
import { modelErrorResponse } from "@/server/errors";

export const maxDuration = 60;

// The browser shrinks photos first, so a real upload is far below this.
const MAX_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const photo = form?.get("photo");

  if (!(photo instanceof File) || photo.size === 0) {
    return Response.json({ error: "Please add a photo." }, { status: 400 });
  }
  if (!IMAGE_TYPES.includes(photo.type)) {
    return Response.json({ error: "Please use a JPEG, PNG or WebP photo." }, { status: 415 });
  }
  if (photo.size > MAX_BYTES) {
    return Response.json({ error: "That photo is too large. The limit is 4 MB." }, { status: 413 });
  }

  try {
    const species = await identifySpecies(new Uint8Array(await photo.arrayBuffer()), photo.type);
    if (!species) {
      return Response.json(
        { error: "We couldn't find an animal, plant or mushroom in that photo. Try a closer or clearer one." },
        { status: 422 },
      );
    }
    return Response.json({ species });
  } catch (error) {
    return modelErrorResponse(error, "We couldn't identify that photo. Please try again.");
  }
}
