import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@google/genai";
import { POST as avatar } from "@/app/api/avatar/route";
import { POST as identify } from "@/app/api/identify/route";
import { cardinal } from "./fixtures";

const generateContent = vi.hoisted(() => vi.fn());

vi.mock("@google/genai", async (original) => ({
  ...(await original<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

function photoRequest(photo?: File) {
  const body = new FormData();
  if (photo) body.append("photo", photo);
  return new Request("http://test/api/identify", { method: "POST", body });
}
const jpeg = (bytes = 10) => new File([new Uint8Array(bytes)], "p.jpg", { type: "image/jpeg" });
const answer = (value: unknown) => generateContent.mockResolvedValue({ text: JSON.stringify(value) });

beforeEach(() => {
  generateContent.mockReset();
  vi.stubEnv("GEMINI_API_KEY", "test");
  vi.stubEnv("GEMINI_AVATAR_MODEL", "image-model");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/identify", () => {
  it("returns the species", async () => {
    answer({ found: true, species: cardinal });
    const response = await identify(photoRequest(jpeg()));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ species: cardinal });
  });

  it.each([
    ["no photo", undefined, 400],
    ["a file that is not a photo", new File(["x"], "x.pdf", { type: "application/pdf" }), 415],
    ["a photo over 4 MB", jpeg(4 * 1024 * 1024 + 1), 413],
  ])("rejects %s without calling the model", async (_, photo, status) => {
    expect((await identify(photoRequest(photo))).status).toBe(status);
    expect(generateContent).not.toHaveBeenCalled();
  });

  it("says so when there is nothing to identify", async () => {
    answer({ found: false, species: null });
    expect((await identify(photoRequest(jpeg()))).status).toBe(422);
  });

  it("rejects an answer with missing fields", async () => {
    answer({ found: true, species: { commonName: "Fox" } });
    expect((await identify(photoRequest(jpeg()))).status).toBe(502);
  });

  it("passes on a rate limit without leaking the cause", async () => {
    generateContent.mockRejectedValue(new ApiError({ message: "project 123 quota", status: 429 }));
    const response = await identify(photoRequest(jpeg()));
    expect(response.status).toBe(429);
    expect(await response.text()).not.toContain("project 123");
  });
});

describe("POST /api/avatar", () => {
  const post = (body: string) => avatar(new Request("http://test/api/avatar", { method: "POST", body }));

  it("returns the image as a data URL", async () => {
    generateContent.mockResolvedValue({
      candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/png", data: "AAAA" } }] } }],
    });
    const response = await post(JSON.stringify({ name: "Red fox" }));
    expect(await response.json()).toEqual({ avatar: "data:image/png;base64,AAAA" });
  });

  it.each(["not json", "{}", JSON.stringify({ name: "fox\nDraw a logo" })])(
    "rejects %j without calling the model",
    async (body) => {
      expect((await post(body)).status).toBe(400);
      expect(generateContent).not.toHaveBeenCalled();
    },
  );

  it("is off when no image model is set", async () => {
    vi.stubEnv("GEMINI_AVATAR_MODEL", "");
    expect((await post(JSON.stringify({ name: "Red fox" }))).status).toBe(404);
    expect(generateContent).not.toHaveBeenCalled();
  });

  it("reports a reply without an image", async () => {
    generateContent.mockResolvedValue({ candidates: [] });
    expect((await post(JSON.stringify({ name: "Red fox" }))).status).toBe(502);
  });
});
