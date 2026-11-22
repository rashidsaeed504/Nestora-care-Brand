import React from 'react';

export const CloudShape: React.FC<{
  className?: string;
  fill?: string;
  size?: number;
}> = ({ className = '', fill = '#FBF4EA', size = 80 }) => {
  return (
    <svg
      width={size}
      height={(size * 52) / 80}
      viewBox="0 0 80 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`animate-soft-float pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M60 48H16C7.16 48 0 40.84 0 32C0 24.36 5.37 18 12.63 16.4C13.88 7.15 21.84 0 31.5 0C39.46 0 46.23 4.88 48.97 12C50.68 10.74 52.76 10 55 10C61.08 10 66 14.92 66 21C66 21.57 65.96 22.13 65.86 22.68C73.87 24.29 80 31.42 80 40C80 44.42 76.42 48 72 48H60Z"
        fill={fill}
      />
    </svg>
  );
};

export const MoonShape: React.FC<{
  className?: string;
  fill?: string;
  size?: number;
}> = ({ className = '', fill = '#F0E4D4', size = 48 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M38 27C37.2 36.4 29.4 44 20 44C9.5 44 1 35.5 1 25C1 15.6 7.8 7.8 17.2 6.2C15.2 9.5 14 13.6 14 18C14 29 23 38 34 38C35.4 38 36.7 37.8 38 27Z"
        fill={fill}
      />
    </svg>
  );
};
