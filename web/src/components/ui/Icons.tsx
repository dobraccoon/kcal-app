type P = { color?: string; size?: number };

export const IconPlus = ({ color = 'currentColor', size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 5v14M5 12h14" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
);

export const IconSearch = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="11" cy="11" r="7" stroke={color} strokeWidth="1.6"/>
    <path d="M20 20l-3.5-3.5" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
);

export const IconChevLeft = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M15 6l-6 6 6 6" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const IconChevRight = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M9 6l6 6-6 6" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const IconChevDown = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M6 9l6 6 6-6" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const IconClose = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
);

export const IconTrash = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const IconEdit = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4 20h4L19 9l-4-4L4 16v4z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/>
    <path d="M14 6l4 4" stroke={color} strokeWidth="1.6"/>
  </svg>
);

export const IconCalendar = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="3" y="5" width="18" height="16" rx="2" stroke={color} strokeWidth="1.6"/>
    <path d="M3 9h18M8 3v4M16 3v4" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
);

export const IconHome = ({ color = 'currentColor', size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1v-9z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/>
  </svg>
);

export const IconChart = ({ color = 'currentColor', size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
);

export const IconBook = ({ color = 'currentColor', size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4 4h10a4 4 0 014 4v12H8a4 4 0 01-4-4V4z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/>
    <path d="M4 16a4 4 0 014-4h10" stroke={color} strokeWidth="1.6"/>
  </svg>
);

export const IconUser = ({ color = 'currentColor', size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="4" stroke={color} strokeWidth="1.6"/>
    <path d="M4 21a8 8 0 0116 0" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
);

export const IconDish = ({ color = 'currentColor', size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M3 12a9 9 0 0118 0" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
    <path d="M2 12h20M5 16h14" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
);

export const IconApple = ({ color = 'currentColor', size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 8c-1-3-4-3-4-3s1 2-1 3c-2 1-3 3-3 6 0 4 3 8 6 8 1 0 1-1 2-1s1 1 2 1c3 0 6-4 6-8 0-3-1-5-3-6-2-1-1-3-1-3s-3 0-4 3z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/>
  </svg>
);

export const IconDownload = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3v13m0 0l-5-5m5 5l5-5M4 21h16" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const IconUpload = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 21V8m0 0l-5 5m5-5l5 5M4 3h16" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const IconCheck = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M5 12l4 4 10-10" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const IconCamera = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="2" y="6" width="20" height="14" rx="2" stroke={color} strokeWidth="1.6"/>
    <circle cx="12" cy="13" r="4" stroke={color} strokeWidth="1.6"/>
    <path d="M8 6l1-3h6l1 3" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/>
  </svg>
);

export const IconSparkle = ({ color = 'currentColor', size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"
          stroke={color} strokeWidth="1.6" strokeLinejoin="round"/>
  </svg>
);
