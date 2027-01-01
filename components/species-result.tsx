import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  CircleCheck,
  CircleHelp,
  ExternalLink,
  Loader2,
  OctagonAlert,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RequestError, requestAvatar } from "@/lib/api";
import type { HistoryItem } from "@/lib/history";
import { confidenceLabel, wikipediaUrl, type Species } from "@/lib/species";
import { cn } from "@/lib/utils";

const SAFETY = {
  safe: { label: "Usually safe", icon: CircleCheck, style: "border-emerald-400/50 text-emerald-300" },
  caution: { label: "Take care", icon: TriangleAlert, style: "border-amber-400/50 text-amber-300" },
  dangerous: { label: "Dangerous", icon: OctagonAlert, style: "border-red-400/60 text-red-300" },
  unknown: { label: "Safety unknown", icon: CircleHelp, style: "text-muted-foreground" },
} satisfies Record<Species["safety"], unknown>;

type Props = { item: HistoryItem; stickers: boolean; onReset: () => void };

export default function SpeciesResult({ item, stickers, onReset }: Props) {
  const { species } = item;
  const safety = SAFETY[species.safety];
  const heading = useRef<HTMLHeadingElement>(null);

  // Tell keyboard and screen reader users that the page content changed.
  useEffect(() => heading.current?.focus(), []);

  return (
    <article className="grid gap-8 lg:grid-cols-[2fr_3fr]">
      <div className="space-y-6">
        <div className="relative aspect-square overflow-hidden rounded-xl border bg-card">
          <Image src={item.photo} alt="Your photo" fill unoptimized className="object-cover" />
        </div>
        {stickers && <Sticker name={species.commonName} />}
      </div>

      <div className="space-y-8">
        <div>
          <p className="text-sm text-muted-foreground">
            {confidenceLabel(species.confidence)} ({Math.round(species.confidence * 100)}%)
          </p>
          <h1 ref={heading} tabIndex={-1} className="mt-1 text-4xl font-bold tracking-tight outline-none">
            {species.commonName}
          </h1>
          <p className="mt-1 text-lg text-muted-foreground italic">{species.scientificName}</p>
          {species.otherNames.length > 0 && (
            <p className="mt-2 text-sm text-muted-foreground">
              Also called {species.otherNames.slice(0, 3).join(", ")}
            </p>
          )}
        </div>

        <div className={cn("flex gap-3 rounded-lg border bg-card p-4", safety.style)}>
          <safety.icon className="size-5 shrink-0" aria-hidden />
          <p>
            <strong>{safety.label}.</strong>{" "}
            <span className="text-foreground">{species.safetyNote}</span>
          </p>
        </div>

        <p className="text-lg leading-relaxed">{species.description}</p>

        <section>
          <h2 className="font-semibold">How to recognise it</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-primary">
            {species.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>

        <dl className="grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="font-semibold">Habitat</dt>
            <dd className="mt-1 text-muted-foreground">{species.habitat}</dd>
          </div>
          <div>
            <dt className="font-semibold">Where it lives</dt>
            <dd className="mt-1 text-muted-foreground">{species.range}</dd>
          </div>
        </dl>

        <section className="rounded-lg bg-secondary p-5">
          <h2 className="font-semibold">Did you know?</h2>
          <p className="mt-1">{species.funFact}</p>
        </section>

        <div className="flex flex-wrap gap-3">
          <Button size="lg" onClick={onReset}>
            Identify another
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href={wikipediaUrl(species)} target="_blank" rel="noreferrer">
              Look it up on Wikipedia
              <ExternalLink aria-hidden />
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}

function Sticker({ name }: { name: string }) {
  const [state, setState] = useState<{ loading: boolean; error?: string }>({ loading: false });
  const [avatar, setAvatar] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function create() {
    const controller = new AbortController();
    request.current = controller;
    setState({ loading: true });
    try {
      setAvatar(await requestAvatar(name, controller.signal));
    } catch (error) {
      if (controller.signal.aborted) return;
      const message =
        error instanceof RequestError ? error.message : "We couldn't make a sticker. Please try again.";
      setState({ loading: false, error: message });
    }
  }

  if (avatar) {
    return (
      <div className="text-center">
        <Image
          src={avatar}
          alt={`Cartoon sticker of ${name}`}
          width={224}
          height={224}
          unoptimized
          className="mx-auto size-56 rounded-full border-4 object-cover"
        />
        <a href={avatar} download={`${name}-sticker`} className="mt-3 inline-block underline">
          Save sticker
        </a>
      </div>
    );
  }

  return (
    <div className="text-center">
      <Button variant="secondary" onClick={create} disabled={state.loading}>
        {state.loading ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <Sparkles aria-hidden />
        )}
        {state.loading ? "Drawing your sticker…" : "Make a sticker of it"}
      </Button>
      {state.error && (
        <p role="alert" className="mt-2 text-sm text-muted-foreground">
          {state.error}
        </p>
      )}
    </div>
  );
}
