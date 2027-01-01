import { useEffect, useRef, useState } from "react";
import { Camera, SwitchCamera } from "lucide-react";
import Modal from "@/components/modal";
import { Button } from "@/components/ui/button";

type Props = { onCapture: (photo: Blob) => void; onClose: () => void };

export default function CameraDialog({ onCapture, onClose }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [status, setStatus] = useState<"starting" | "ready" | "error">("starting");

  useEffect(() => {
    let stream: MediaStream | undefined;
    let cancelled = false;

    async function start() {
      try {
        const opened = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } });
        // The dialog may have closed while the browser was asking for permission.
        if (cancelled) return opened.getTracks().forEach((track) => track.stop());
        stream = opened;
        if (video.current) video.current.srcObject = opened;
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    start();
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [facing]);

  function capture() {
    const element = video.current;
    if (!element) return;
    const canvas = document.createElement("canvas");
    canvas.width = element.videoWidth;
    canvas.height = element.videoHeight;
    canvas.getContext("2d")?.drawImage(element, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return setStatus("error");
      onCapture(blob);
      onClose();
    }, "image/jpeg", 0.9);
  }

  return (
    <Modal title="Take a photo" onClose={onClose}>
      {status === "error" ? (
        <p role="alert" className="py-8 text-center">
          We couldn&apos;t use your camera. Allow camera access in your browser, or close this and
          choose a photo instead.
        </p>
      ) : (
        <>
          <video
            ref={video}
            autoPlay
            playsInline
            muted
            onLoadedData={() => setStatus("ready")}
            className="aspect-square w-full rounded-lg bg-black object-contain"
          />
          <div className="mt-4 flex justify-center gap-3">
            <Button size="lg" onClick={capture} disabled={status !== "ready"}>
              <Camera aria-hidden />
              Take photo
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                setStatus("starting");
                setFacing(facing === "user" ? "environment" : "user");
              }}
            >
              <SwitchCamera aria-hidden />
              Switch camera
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
