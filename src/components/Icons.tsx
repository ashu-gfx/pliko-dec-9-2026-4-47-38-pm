import type { ConfigTabId } from '../data/bikes';

export function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-[46%] h-[46%]" aria-hidden="true">
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className ?? 'w-[40%] h-[40%]'}
      aria-hidden="true"
    >
      <path
        d="M19 12H5M11 6l-6 6 6 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className ?? 'w-[40%] h-[40%]'}
      aria-hidden="true"
    >
      <path
        d="M5 12h14M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TabIcon({ id, size }: { id: ConfigTabId; size: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 36 36',
    fill: 'none' as const,
    'aria-hidden': true as const,
  };

  switch (id) {
    case 'wheels':
      return (
        <svg {...common}>
          <circle cx="18" cy="18" r="12" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="18" cy="18" r="2.6" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M18 6v9.4M18 20.6V30M6 18h9.4M20.6 18H30M9.5 9.5l6.6 6.6M19.9 19.9l6.6 6.6M26.5 9.5l-6.6 6.6M16.1 19.9l-6.6 6.6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'saddle':
      return (
        <svg {...common}>
          <path
            d="M7 15.5c2.8-1 6.2-.7 9.8.6 3.5 1.3 7.7 1.3 11.4.4 1.2-.3 2.1.6 1.7 1.7-.7 2-2.9 3.1-5.8 3.1-3.4 0-6.2-.8-9.2-.8-2.9 0-5.4.9-7.2 0-1.6-.8-2.1-4.5-.7-5z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 21v9.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'handlebar':
      return (
        <svg {...common}>
          <path
            d="M6.5 13h5.2c1.6 0 2.7 1.1 3.4 2.4.6 1.1 1.6 1.6 2.9 1.6s2.3-.5 2.9-1.6c.7-1.3 1.8-2.4 3.4-2.4h5.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 17v12M5 13h3.5M27.5 13H31"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'basket':
      return (
        <svg {...common}>
          <path
            d="M7.5 13h21l-2.4 13.5a2 2 0 0 1-2 1.5H11.9a2 2 0 0 1-2-1.5L7.5 13z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 13h24M14 13v15M22 13v15M8.7 20.5h18.6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
