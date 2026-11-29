import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Private Booking Portal | Aster House",
  description: "A discreet, considered booking administration experience.",
  robots: { index: false, follow: false }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
