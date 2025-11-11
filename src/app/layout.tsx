import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/lib/language-context";

export const metadata: Metadata = {
  title: "Q - AI Courseware Generator",
  description: "Create stunning courseware with AI",
  icons: {
    icon: "https://ugc.same-assets.com/lVCm9NxFxgEI4cM1PzPyDSGEzqHiGqL3.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased" suppressHydrationWarning>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
