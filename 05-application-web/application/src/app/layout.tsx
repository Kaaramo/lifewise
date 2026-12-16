import type { Metadata } from "next";
import { Provider } from "../components/provider";
import { Shell } from "../components/shell";
import "./globals.css";
export const metadata: Metadata = {
  title: "LIFEWISE · Tableau de bord",
  description: "Démonstration synthétique du tableau de bord LIFEWISE.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Provider>
          <Shell>{children}</Shell>
        </Provider>
      </body>
    </html>
  );
}
