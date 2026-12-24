import React from 'react';

export interface CloudDividerProps {
  fillColor?: string; // Hex or CSS color string matching the target section fill
  position?: 'top' | 'bottom';
  variant?: 'clouds' | 'soft-wave' | 'scallop';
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
      className={`pointer-events-none relative w-full select-none leading-none ${
        isTop ? '-mt-[3px]' : '-mb-[3px]'
      } ${className}`}
      style={{ transform }}
    >
      {variant === 'clouds' ? (
        <svg
          viewBox="0 0 1440 88"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block h-9 w-full md:h-14 lg:h-16"
        >
          {/* Gentle, puffy overlapping cloud contours */}
          <path
            d="M0 88V38C65 38 110 52 175 52C250 52 290 22 375 22C460 22 505 46 590 46C670 46 710 18 800 18C890 18 930 42 1020 42C1100 42 1145 20 1230 20C1310 20 1360 44 1440 44V88H0Z"
            fill={fillColor}
          />
          <path
            d="M0 88V54C70 54 130 68 200 68C280 68 330 40 410 40C490 40 540 60 620 60C700 60 750 34 830 34C910 34 960 56 1040 56C1120 56 1170 32 1250 32C1330 32 1380 54 1440 54V88H0Z"
            fill={fillColor}
            opacity="0.45"
          />
        </svg>
      ) : variant === 'scallop' ? (
        <svg
          viewBox="0 0 1440 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block h-7 w-full md:h-11 lg:h-12"
        >
          {/* Soft scalloped arches */}
          <path
            d="M0 64V36C60 12 120 12 180 36C240 12 300 12 360 36C420 12 480 12 540 36C600 12 660 12 720 36C780 12 840 12 900 36C960 12 1020 12 1080 36C1140 12 1200 12 1260 36C1320 12 1380 12 1440 36V64H0Z"
            fill={fillColor}
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 1440 70"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block h-8 w-full md:h-12 lg:h-14"
        >
          {/* Gentle rolling wave transition */}
          <path
            d="M0 70V28C180 52 360 10 540 28C720 46 900 14 1080 32C1260 50 1380 20 1440 28V70H0Z"
            fill={fillColor}
          />
        </svg>
      )}
      {/* Solid 3px bleed strip overlapping SVG bottom and target section to prevent 1px subpixel seams */}
      <div className="-mt-[1px] h-[3px] w-full" style={{ backgroundColor: fillColor }} />
    </div>
  );
};
