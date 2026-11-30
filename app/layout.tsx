import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ELORA — A space to become",
  description:
    "Your personal space for growth, balance, wellness and becoming the person you aspire to be.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
