import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "PigeonPost — Send Messages by Pigeon",
  description:
    "A messaging app where your messages are delivered by virtual carrier pigeons across the Philippines. The farther the distance, the longer the delivery!",
  icons: { icon: "/images/pigeon-icon.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          crossOrigin=""
        />
      </head>
      <body className="bg-parchment text-ink antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
