import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Pi Neural 4D Observatory", description: "Pi Mainnet telemetry and provenance-aware transaction flow visualization" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }
