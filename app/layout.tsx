import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NatureLens: identify animals and plants from a photo",
  description:
    "Take or upload a photo to find out which animal, plant or mushroom it shows, where it lives and whether it is safe to approach.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
