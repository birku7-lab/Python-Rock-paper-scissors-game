import type {Move} from '../data/pythonSource';

interface MoveIconProps {
  move: Move;
  className?: string;
}

export function MoveIcon({move, className = 'w-11 h-11'}: MoveIconProps) {
  if (move === 'rock') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M17 31C17 26.5817 20.5817 23 25 23H40C44.9706 23 49 27.0294 49 32V38C49 45.732 42.732 52 35 52H29C22.3726 52 17 46.6274 17 40V31Z"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect x="20" y="16" width="8" height="14" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="2.5" />
        <rect x="28" y="14" width="8" height="15" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="2.5" />
        <rect x="36" y="16" width="8" height="14" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="2.5" />
        <path
          d="M17 33C17 29.6863 19.6863 27 23 27H30C33.3137 27 36 29.6863 36 33C36 36.3137 33.3137 39 30 39H23"
          fill="#FFFFFF"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (move === 'paper') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M19 30V19C19 16.7909 20.7909 15 23 15C25.2091 15 27 16.7909 27 19V28M27 28V14C27 11.7909 28.7909 10 31 10C33.2091 10 35 11.7909 35 14V28M35 28V16C35 13.7909 36.7909 12 39 12C41.2091 12 43 13.7909 43 16V30M43 30V22C43 19.7909 44.7909 18 47 18C49.2091 18 51 19.7909 51 22V37C51 46.3888 43.3888 54 34 54H31C23.8203 54 18 48.1797 18 41V37L12.5 31.5C11.1193 30.1193 11.1193 27.8807 12.5 26.5C13.8807 25.1193 16.1193 25.1193 17.5 26.5L19 28"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="21" cy="45" r="8" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="43" cy="45" r="8" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.5" />
      <path
        d="M26.5 39L46 13M37.5 39L18 13"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="31.5" r="2.25" fill="currentColor" />
    </svg>
  );
}
