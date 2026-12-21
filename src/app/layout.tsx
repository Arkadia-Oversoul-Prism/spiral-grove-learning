import type { Metadata, Viewport } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getSessionUser } from "@/lib/session";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Spiral Grove Living University",
    template: "%s | Spiral Grove",
  },
  description:
    "Practical, accessible learning for work, creativity, and everyday life. Start with AI for Everyday Work: five lessons, one finished piece of work.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#102b28",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSessionUser();
  return (
    <html lang="en">
      <body>
        <SiteHeader user={session?.user ?? null} />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
