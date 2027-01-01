"use client";

import { useRef, useState } from "react";
import { History, Leaf, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import CameraDialog from "@/components/camera-dialog";
import HistoryDialog from "@/components/history-dialog";
import PhotoPicker from "@/components/photo-picker";
import SpeciesResult from "@/components/species-result";
import { RequestError, requestIdentification } from "@/lib/api";
import { addToHistory, type HistoryItem } from "@/lib/history";
import { preparePhoto } from "@/lib/image";

type View =
  | { name: "start"; error?: string }
  | { name: "loading" }
  | { name: "result"; item: HistoryItem };

export default function NatureLens({ stickers }: { stickers: boolean }) {
  const [view, setView] = useState<View>({ name: "start" });
  const [dialog, setDialog] = useState<"camera" | "history" | null>(null);
  const request = useRef<AbortController | null>(null);

  function show(next: View) {
    request.current?.abort();
    setView(next);
  }

  async function identify(file: Blob) {
    show({ name: "loading" });
    const controller = new AbortController();
    request.current = controller;

    try {
      const photo = await preparePhoto(file).catch(() => {
        throw new RequestError("We couldn't open that file. Please try a JPEG, PNG or WebP photo.");
      });
      const species = await requestIdentification(photo.upload, controller.signal);
      if (controller.signal.aborted) return;

      const item = { id: crypto.randomUUID(), savedAt: Date.now(), photo: photo.preview, species };
      addToHistory({ ...item, photo: photo.thumbnail });
      setView({ name: "result", item });
    } catch (error) {
      if (controller.signal.aborted) return;
      const message =
        error instanceof RequestError ? error.message : "Something went wrong. Please try again.";
      setView({ name: "start", error: message });
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <button
            type="button"
            onClick={() => show({ name: "start" })}
            className="flex items-center gap-2 rounded-md text-lg font-semibold"
          >
            <Leaf className="size-5 text-primary" aria-hidden />
            NatureLens
          </button>
          <Button variant="ghost" onClick={() => setDialog("history")}>
            <History aria-hidden />
            History
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
        {view.name === "start" && (
          <PhotoPicker error={view.error} onPhoto={identify} onCamera={() => setDialog("camera")} />
        )}
        {view.name === "loading" && (
          <div role="status" className="flex flex-col items-center gap-4 py-24 text-center">
            <Loader2 className="size-10 animate-spin text-primary" aria-hidden />
            <p className="text-lg font-medium">Identifying your photo…</p>
            <Button variant="outline" onClick={() => show({ name: "start" })}>
              Cancel
            </Button>
          </div>
        )}
        {view.name === "result" && (
          <SpeciesResult
            key={view.item.id}
            item={view.item}
            stickers={stickers}
            onReset={() => show({ name: "start" })}
          />
        )}
      </main>

      <footer className="border-t px-4 py-6 text-center text-sm text-muted-foreground">
        Identified by AI, which can be wrong. Never eat or handle something based on this result.
      </footer>

      {dialog === "camera" && <CameraDialog onCapture={identify} onClose={() => setDialog(null)} />}
      {dialog === "history" && (
        <HistoryDialog
          onSelect={(item) => show({ name: "result", item })}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
