import { History } from "../../components/history";
import { Suspense } from "react";
export default function Page() {
  return (
    <Suspense fallback={<p>Chargement de l’historique…</p>}>
      <History />
    </Suspense>
  );
}
