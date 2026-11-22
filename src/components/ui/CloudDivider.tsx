import React from 'react';

export interface CloudDividerProps {
  fillColor?: string; // Hex or CSS color string for the cloud fill, e.g. '#FBF4EA' or '#F6CDB5'
  position?: 'top' | 'bottom';
  variant?: 'clouds' | 'soft-wave';
  className?: string;
}

export const CloudDivider: React.FC<CloudDividerProps> = ({
  fillColor = '#FBF4EA',
  position = 'bottom',
  variant = 'clouds',
  className = '',
}) => {
  const isTop = position === 'top';
  const transform = isTop ? 'rotate(180deg)' : 'none';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative w-full select-none overflow-hidden leading-none ${className}`}
      style={{ transform }}
    >
      {variant === 'clouds' ? (
        <svg
          viewBox="0 0 1440 88"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block h-10 w-full md:h-16 lg:h-20"
        >
          {/* Gentle, puffy overlapping cloud contours */}
          <path
            d="M0 88V35C65 35 110 50 175 50C250 50 290 20 375 20C460 20 505 45 590 45C670 45 710 15 800 15C890 15 930 40 1020 40C1100 40 1145 18 1230 18C1310 18 1360 42 1440 42V88H0Z"
            fill={fillColor}
          />
          <path
            d="M0 88V52C70 52 130 68 200 68C280 68 330 38 410 38C490 38 540 60 620 60C700 60 750 32 830 32C910 32 960 55 1040 55C1120 55 1170 30 1250 30C1330 30 1380 52 1440 52V88H0Z"
            fill={fillColor}
            opacity="0.5"
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 1440 70"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block h-8 w-full md:h-14 lg:h-16"
        >
          {/* Gentle rolling wave transition */}
          <path
            d="M0 70V28C180 50 360 10 540 28C720 46 900 14 1080 32C1260 50 1380 20 1440 28V70H0Z"
            fill={fillColor}
          />
        </svg>
      )}
    </div>
  );
};
