import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ModalProvider } from "@/components/modal-context";
import { LangProvider } from "@/components/i18n";
import { GovPopupProvider } from "@/components/gov-popups";
import "./gov.css";
import "./gov-hospital-nav.css";

export const metadata: Metadata = {
  title: { default: "AAMBU 108 Government Portal", template: "%s · AAMBU 108 Government Portal" },
  description: "AAMBU 108 Government Portal — emergency response, ambulance fleet and hospital readiness monitoring.",
};
export const viewport: Viewport = { themeColor: "#0A5F36", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><LangProvider><ModalProvider><GovPopupProvider>{children}</GovPopupProvider></ModalProvider></LangProvider></body>
    </html>
  );
}
