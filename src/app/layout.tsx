import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AOSSC Map | Visualizing Your Birding Journey",
  description: "A premium birding catalog and location visualizer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
