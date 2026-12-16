import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconDashboard(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="3" y="3" width="7.5" height="8.5" rx="1.6" />
      <rect x="13.5" y="3" width="7.5" height="5" rx="1.6" />
      <rect x="3" y="15.5" width="7.5" height="5.5" rx="1.6" />
      <rect x="13.5" y="11.5" width="7.5" height="9.5" rx="1.6" />
    </Base>
  );
}

export function IconBox(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M20.5 7.8v8.4a1.8 1.8 0 0 1-.94 1.58l-6.7 3.6a1.8 1.8 0 0 1-1.72 0l-6.7-3.6A1.8 1.8 0 0 1 3.5 16.2V7.8a1.8 1.8 0 0 1 .94-1.58l6.7-3.6a1.8 1.8 0 0 1 1.72 0l6.7 3.6A1.8 1.8 0 0 1 20.5 7.8Z" />
      <path d="m3.8 7 8.2 4.4L20.2 7" />
      <path d="M12 11.4V21" />
    </Base>
  );
}

export function IconReceipt(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M6 3h12v18l-2.2-1.5-1.9 1.5-1.9-1.5L10 21l-1.9-1.5L6 21Z" />
      <path d="M9.5 8h5M9.5 12h5" />
    </Base>
  );
}

export function IconTruck(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M3 6.5h9.5v10H3z" />
      <path d="M12.5 10H17l3.5 3v3.5h-8" />
      <circle cx="7" cy="18.5" r="1.8" />
      <circle cx="16.8" cy="18.5" r="1.8" />
    </Base>
  );
}

export function IconChart(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8 16v-4M12.5 16V8M17 16v-6.5" />
    </Base>
  );
}

export function IconSpark(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M12 3.2 13.7 9l5.8 1.7-5.8 1.7L12 18.2l-1.7-5.8L4.5 10.7 10.3 9Z" />
      <path d="M18.6 16.4 19.3 18.7l2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7Z" />
    </Base>
  );
}

export function IconMail(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.2" />
      <path d="m3.8 7 8.2 5.6L20.2 7" />
    </Base>
  );
}

export function IconMenu(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Base>
  );
}

export function IconClose(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Base>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </Base>
  );
}

export function IconArrowUp(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Base>
  );
}

export function IconArrowDown(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </Base>
  );
}

export function IconSort(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M8 8.5 12 4.5l4 4M8 15.5l4 4 4-4" />
    </Base>
  );
}

/** The DropAI mark: a droplet carrying a spark. */
export function LogoMark(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <rect width="32" height="32" rx="9" fill="url(#dropai-logo)" />
      <path
        d="M16 8.4c3.3 3.4 5.4 6.2 5.4 8.9a5.4 5.4 0 1 1-10.8 0c0-2.7 2.1-5.5 5.4-8.9Z"
        fill="#fff"
        fillOpacity="0.94"
      />
      <path
        d="M16 14.2v5.4M13.6 16.4 16 14.2l2.4 2.2"
        stroke="#5b48e8"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="dropai-logo" x1="0" y1="0" x2="32" y2="32">
          <stop stopColor="#8b7bff" />
          <stop offset="1" stopColor="#5b48e8" />
        </linearGradient>
      </defs>
    </svg>
  );
}
