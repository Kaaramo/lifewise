import type { CSSProperties } from "react";

const paths = {
  overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  history: "M3 12a9 9 0 1 0 3-6.7 M3 3v5h5 M12 7v5l3 2",
  chart: "M4 3v17h17 M8 15l4-5 4 2 5-7",
  settings: "M4 7h16 M4 17h16 M8 4v6 M16 14v6",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  departure: "M10 4H4v16h6 M9 12h12 M17 8l4 4-4 4",
  check: "M5 12l4 4L19 6",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v5l3 2",
  arrow: "M4 12h16 M14 6l6 6-6 6",
  back: "M20 12H4 M10 6l-6 6 6 6",
  shield: "M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6",
  edit: "M14 5l5 5 M4 20l1-6L16 3l5 5-11 11z",
  wallet: "M3 7V5h15v3 M3 8h18v12H3z M16 12h5v4h-5z",
  key: "M8 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M12 12l9 9 M16 16l3-3 M19 19l3-3",
  phone: "M7 2h10v20H7z M11 18h2",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 11v6 M12 7v1",
  trash: "M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7",
  reset: "M3 11a9 9 0 1 1 2 7 M3 4v7h7",
  message: "M3 4h18v13H8l-5 4z M7 8h10 M7 12h6",
  layers: "M12 3L2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5",
} as const;
export type IconName = keyof typeof paths;
export function Icon({
  name,
  size = 20,
  style,
}: {
  name: IconName;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={style}
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function objectIcon(object?: string | null): IconName {
  return object === "Portefeuille"
    ? "wallet"
    : object === "Clés"
      ? "key"
      : object === "Téléphone"
        ? "phone"
        : "eye";
}
