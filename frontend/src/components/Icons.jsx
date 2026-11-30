export function CampusFixMark({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="9" height="9" rx="2" fill="#B4D3FF" />
      <rect x="13" y="2" width="9" height="9" rx="2" fill="#B4D3FF" />
      <rect x="2" y="13" width="9" height="9" rx="2" fill="#B4D3FF" />
      <rect x="13" y="13" width="9" height="9" rx="2" fill="#B4D3FF" fillOpacity="0.65" />
    </svg>
  );
}

export function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 5.5H17M3 10H17M3 14.5H17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10.5 3.5V3C10.5 2.44772 10.0523 2 9.5 2H3C2.44772 2 2 2.44772 2 3V9.5C2 10.0523 2.44772 10.5 3 10.5H3.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TrendLine({ points = '2,22 24,18 46,12 68,14 90,4' }) {
  return (
    <svg
      width="92"
      height="26"
      viewBox="0 0 92 26"
      fill="none"
      aria-hidden="true"
    >
      <polyline
        points={points}
        stroke="#B4D3FF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
