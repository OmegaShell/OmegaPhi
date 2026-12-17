import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 36, className = '' }) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-full overflow-hidden shrink-0 shadow-sm ${className}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Top: Black */}
        <path d="M 50 50 L 15 15 A 50 50 0 0 1 85 15 Z" fill="#111111" />
        {/* Right: Yellow / Gold */}
        <path d="M 50 50 L 85 15 A 50 50 0 0 1 85 85 Z" fill="#ffb600" />
        {/* Bottom: Blue */}
        <path d="M 50 50 L 85 85 A 50 50 0 0 1 15 85 Z" fill="#1155cc" />
        {/* Left: Red */}
        <path d="M 50 50 L 15 85 A 50 50 0 0 1 15 15 Z" fill="#cc0000" />
        {/* Center circular badge with ΩΦ */}
        <circle cx="50" cy="50" r="22" fill="#111111" stroke="#ffffff" strokeWidth="2.5" />
        <text
          x="50"
          y="52"
          fontFamily="'Outfit', sans-serif"
          fontSize="18"
          fontWeight="300"
          fill="#ffffff"
          textAnchor="middle"
          dominantBaseline="middle"
          letterSpacing="-1"
        >
          ΩΦ
        </text>
      </svg>
    </div>
  );
};
