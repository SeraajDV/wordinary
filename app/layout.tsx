import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";
import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/fraunces/400-italic.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/permanent-marker/400.css";
import "./globals.css";
import { ConvexAuthNextjsServerProvider } from "@/lib/convexAuth";
import { Shell } from "@/components/ui";

export const metadata: Metadata = {
  title: "Wordinary | Make words extraordinary",
  description: "A little more curious. Discover, like, save and share words worth knowing.",
  icons: {
    icon: "/wordinary.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <ConvexAuthNextjsServerProvider>
          <Shell>{children}</Shell>
        </ConvexAuthNextjsServerProvider>
      </body>
    </html>
  );
}
