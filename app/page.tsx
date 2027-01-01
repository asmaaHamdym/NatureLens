import NatureLens from "@/components/nature-lens";
import { stickersEnabled } from "@/server/gemini";

export default function Home() {
  return <NatureLens stickers={stickersEnabled()} />;
}
