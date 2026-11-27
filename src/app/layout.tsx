import type { Metadata } from "next";
import { Zilla_Slab, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const zilla = Zilla_Slab({
  variable: "--font-zilla",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const source = Source_Sans_3({
  variable: "--font-source",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "211 Monroe | Leadville, Colorado",
    template: "%s | 211 Monroe",
  },
  description:
    "News, park rules, lease documents and Colorado resident notices " +
    "for 211 Monroe in Leadville, Colorado.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${zilla.variable} ${source.variable}`}>
      <body>{children}</body>
    </html>
  );
}
