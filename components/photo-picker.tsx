import { useRef, useState } from "react";
import { Camera, ImageUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  error?: string;
  onPhoto: (file: File) => void;
  onCamera: () => void;
};

export default function PhotoPicker({ error, onPhoto, onCamera }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <div className="grid items-center gap-10 py-6 lg:grid-cols-2 lg:py-16">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          What did you just find?
        </h1>
        <p className="mt-4 max-w-md text-lg text-muted-foreground">
          Add a photo of an animal, plant or mushroom. NatureLens tells you what it is, where it
          lives and whether to keep your distance.
        </p>
      </div>

      <div>
        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-destructive bg-destructive/15 p-4">
            {error}
          </p>
        )}
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const file = event.dataTransfer.files[0];
            if (file) onPhoto(file);
          }}
          className={cn(
            "flex flex-col items-center gap-5 rounded-xl border-2 border-dashed bg-card px-6 py-12 text-center transition-colors",
            dragging && "border-primary bg-secondary",
          )}
        >
          <ImageUp className="size-10 text-primary" aria-hidden />
          <p className="text-muted-foreground">Drop a photo here, or</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={() => input.current?.click()}>
              Choose a photo
            </Button>
            <Button size="lg" variant="outline" onClick={onCamera}>
              <Camera aria-hidden />
              Use camera
            </Button>
          </div>
          <input
            ref={input}
            type="file"
            accept="image/*"
            aria-label="Photo"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onPhoto(file);
            }}
          />
        </div>
      </div>
    </div>
  );
}
