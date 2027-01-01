import { z } from "zod";

export const SAFETY_LEVELS = ["safe", "caution", "dangerous", "unknown"] as const;

/** What we ask the model for. Also used to validate what it sends back. */
export const speciesSchema = z.object({
  commonName: z.string().min(1).describe("Most widely used English name"),
  scientificName: z.string().min(1).describe("Latin name, as specific as the photo allows"),
  otherNames: z.array(z.string()).describe("Up to 3 other common names"),
  kind: z.enum(["animal", "plant", "fungus"]),
  confidence: z.number().min(0).max(1).describe("How sure the identification is, 0 to 1"),
  description: z.string().describe("Two plain sentences about the species"),
  features: z.array(z.string()).describe("3 to 5 short visual traits that identify it"),
  habitat: z.string(),
  range: z.string().describe("Where in the world it lives"),
  funFact: z.string(),
  safety: z.enum(SAFETY_LEVELS).describe("Risk to people who touch, approach or eat it"),
  safetyNote: z.string().describe("One sentence explaining the safety level"),
});

export type Species = z.infer<typeof speciesSchema>;

export const identificationSchema = z.object({
  found: z.boolean().describe("False if the photo has no recognisable animal, plant or fungus"),
  species: speciesSchema.nullable().describe("Null when found is false"),
});

/** Built from the name instead of asking the model, which can invent links. */
export function wikipediaUrl(species: Pick<Species, "scientificName">) {
  return `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(species.scientificName)}`;
}

export function confidenceLabel(confidence: number) {
  if (confidence >= 0.85) return "Very likely";
  if (confidence >= 0.6) return "Likely";
  return "Best guess";
}

/** Names go into an image prompt, so only accept text that looks like a name. */
export const speciesNameSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[\p{L}\p{M}0-9 .,'’()\-×]+$/u);
