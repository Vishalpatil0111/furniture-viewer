import type { SVGProps } from "react";

export function FurnitureSilhouette({
  pieceId,
  className = "h-5 w-5",
}: {
  pieceId: string;
  className?: string;
}) {
  const common: SVGProps<SVGSVGElement> = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  switch (pieceId) {
    case "lounge-chair":
      return (
        <svg {...common}>
          <path d="M6 12V7.5A3.5 3.5 0 0 1 9.5 4h5A3.5 3.5 0 0 1 18 7.5V12" />
          <rect x="5" y="12" width="14" height="4" rx="1.5" />
          <path d="M7 16l-1 4M17 16l1 4" />
        </svg>
      );
    case "modular-sofa":
      return (
        <svg {...common}>
          <path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" />
          <rect x="3" y="11" width="18" height="5" rx="1.5" />
          <path d="M6 16v3M18 16v3M12 11v5" />
        </svg>
      );
    case "dining-table":
      return (
        <svg {...common}>
          <ellipse cx="12" cy="7.5" rx="8.5" ry="2.5" />
          <path d="M10 10v9M14 10v9M8.5 19h7" />
        </svg>
      );
    case "coffee-table":
      return (
        <svg {...common}>
          <rect x="3.5" y="9" width="17" height="3" rx="1" />
          <path d="M6 12v6M18 12v6M6 15.5h12" />
        </svg>
      );
    case "credenza":
      return (
        <svg {...common}>
          <rect x="3" y="7" width="18" height="9" rx="1.5" />
          <path d="M9 7v9M15 7v9M6 16v3M18 16v3" />
        </svg>
      );
    case "platform-bed":
      return (
        <svg {...common}>
          <path d="M4 12V7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V12" />
          <rect x="3" y="12" width="18" height="4.5" rx="1" />
          <path d="M6 11.5h5M13 11.5h5M5 16.5v2.5M19 16.5v2.5" />
        </svg>
      );
    case "arc-lamp":
      return (
        <svg {...common}>
          <path d="M6 20h6M9 20V9a6 6 0 0 1 11-2" />
          <path d="M17.5 9a2.5 2.5 0 0 1 5 0h-5Z" />
        </svg>
      );
    default:
      return null;
  }
}

export function CameraViewIcon({
  view,
  className = "h-4 w-4",
}: {
  view: "hero" | "front" | "side" | "top" | "detail";
  className?: string;
}) {
  const common: SVGProps<SVGSVGElement> = {
    viewBox: "0 0 20 20",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  switch (view) {
    case "hero":
      return (
        <svg {...common}>
          <path d="M10 2.5L16.5 6.2v7.6L10 17.5 3.5 13.8V6.2L10 2.5Z" />
          <path d="M10 10l6.5-3.8M10 10v7.5M10 10L3.5 6.2" />
        </svg>
      );
    case "front":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="12" height="12" rx="1.5" />
          <circle cx="10" cy="10" r="2" />
        </svg>
      );
    case "side":
      return (
        <svg {...common}>
          <path d="M5 4v12M5 10h10M12 7l3 3-3 3" />
        </svg>
      );
    case "top":
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="6.5" />
          <circle cx="10" cy="10" r="2" />
        </svg>
      );
    case "detail":
      return (
        <svg {...common}>
          <circle cx="9" cy="9" r="5" />
          <path d="M13 13l4 4M9 7v4M7 9h4" />
        </svg>
      );
  }
}

export function RulerIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 13.5L13.5 3l3.5 3.5L6.5 17 3 13.5Z" />
      <path d="M7 9.5l1.5 1.5M9.5 7L11 8.5M12 4.5L13.5 6" />
    </svg>
  );
}

export function RotateIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 10a6 6 0 1 1-1.76-4.24" />
      <path d="M16 3.5v3.25h-3.25" />
    </svg>
  );
}

export function ResetIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 10a6 6 0 1 0 1.76-4.24" />
      <path d="M4 3.5v3.25h3.25" />
    </svg>
  );
}

export function PlayTourIcon({
  playing,
  className = "h-4 w-4",
}: {
  playing: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      {playing ? (
        <rect x="5" y="5" width="10" height="10" rx="1.5" />
      ) : (
        <path d="M6.5 4.5v11l9-5.5-9-5.5Z" />
      )}
    </svg>
  );
}

export function MoodIcon({
  mood,
  className = "h-4 w-4",
}: {
  mood: "daylight" | "golden" | "evening";
  className?: string;
}) {
  const common: SVGProps<SVGSVGElement> = {
    viewBox: "0 0 20 20",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  switch (mood) {
    case "daylight":
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="3.5" />
          <path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.05 1.05M14.25 14.25l1.05 1.05M15.3 4.7l-1.05 1.05M5.75 14.25L4.7 15.3" />
        </svg>
      );
    case "golden":
      return (
        <svg {...common}>
          <path d="M3 14h14M5.5 14a4.5 4.5 0 0 1 9 0" />
          <path d="M10 5.5V4M5.2 7.5L4.2 6.5M14.8 7.5l1-1" />
        </svg>
      );
    case "evening":
      return (
        <svg {...common}>
          <path d="M15.5 11.8A5.8 5.8 0 0 1 8.2 4.5a5.8 5.8 0 1 0 7.3 7.3Z" />
        </svg>
      );
  }
}

export function FormaLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#181715" />
      <path
        d="M9.5 23V11.5C9.5 9.84315 10.8431 8.5 12.5 8.5H22.5"
        stroke="#FAF8F4"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M9.5 15.5H19.5"
        stroke="#FAF8F4"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="21" cy="21" r="2.5" fill="#C6A467" />
    </svg>
  );
}
