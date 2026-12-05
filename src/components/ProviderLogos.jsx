import React from "react";

export default function ProviderLogo({ name, className = "w-5 h-5" }) {
  switch (name) {
    case "google":
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
      );
    case "github":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.11-.75.41-1.27.74-1.56-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.46.11-3.05 0 0 .98-.31 3.2 1.18a11.1 11.1 0 0 1 5.83 0c2.22-1.49 3.2-1.18 3.2-1.18.63 1.59.23 2.76.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.69 5.41-5.25 5.69.42.36.79 1.08.79 2.18v3.23c0 .31.21.68.8.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.73 18.27.5 12 .5z" />
        </svg>
      );
    case "apple":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M16.36 12.93c.02 2.3 2.02 3.07 2.04 3.08-.02.05-.32 1.1-1.06 2.18-.64.94-1.3 1.88-2.34 1.9-1.02.02-1.35-.6-2.52-.6-1.17 0-1.53.58-2.5.62-1 .04-1.77-1.02-2.42-1.96-1.32-1.92-2.33-5.43-.97-7.8.67-1.17 1.87-1.91 3.17-1.93.99-.02 1.92.66 2.52.66.6 0 1.72-.82 2.9-.7.49.02 1.88.2 2.77 1.5-.07.05-1.66.97-1.64 2.9M14.6 5.6c.53-.64.89-1.53.79-2.42-.76.03-1.69.51-2.24 1.15-.49.57-.92 1.48-.8 2.35.85.07 1.71-.43 2.25-1.08" />
        </svg>
      );
    case "base44":
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#6366f1" />
          <path d="M8 7h5.2c1.9 0 3.1.9 3.1 2.4 0 1-.5 1.6-1.3 2 1 .3 1.7 1 1.7 2.3 0 1.7-1.3 2.6-3.4 2.6H8V7zm2.3 3.6h2.4c.8 0 1.3-.3 1.3-1s-.5-1-1.3-1h-2.4v2zm0 3.9h2.7c.9 0 1.4-.4 1.4-1.1s-.5-1.1-1.4-1.1h-2.7v2.2z" fill="#fff" />
        </svg>
      );
    case "wix":
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="3" fill="#000" />
          <text x="12" y="15.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">Wix</text>
        </svg>
      );
    case "bloxdhub":
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#0ea5e9" />
          <circle cx="12" cy="12" r="2.4" fill="#fff" />
          <circle cx="6" cy="6" r="1.6" fill="#fff" />
          <circle cx="18" cy="6" r="1.6" fill="#fff" />
          <circle cx="6" cy="18" r="1.6" fill="#fff" />
          <circle cx="18" cy="18" r="1.6" fill="#fff" />
          <path d="M12 12L6 6M12 12L18 6M12 12L6 18M12 12L18 18" stroke="#fff" strokeWidth="1.1" />
        </svg>
      );
    case "bloxdforge":
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#f97316" />
          <path d="M6 9h12v2h-2l-1 4H9l-1-4H6V9zm2 7h8v1.5H8V16z" fill="#fff" />
        </svg>
      );
    default:
      return null;
  }
}
