import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LangProvider } from "@/components/i18n";
import { ThemeProvider } from "@/components/theme";
import { GovPopupProvider } from "@/components/gov-popups";
import "./gov.css";

export const metadata: Metadata = {
  title: { default: "AAMBU Government Portal", template: "%s · AAMBU Government Portal" },
  description: "AAMBU Government Portal — emergency response, ambulance fleet and hospital readiness monitoring.",
};
export const viewport: Viewport = { themeColor: "#017E7E", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('aambu-theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch(e){}` }} />
        <ThemeProvider><LangProvider><GovPopupProvider>{children}</GovPopupProvider></LangProvider></ThemeProvider>
      </body>
    </html>
  );
}
