/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  /**
   * 'default': Gradient background, white symbol (Standard App Icon)
   * 'minimal': Transparent background, gradient symbol (For light backgrounds)
   * 'white': White background, gradient symbol (For dark tooltips/overlays)
   * 'flat': Gradient background, white symbol, no extra opacity (Solid)
   */
  variant?: 'default' | 'minimal' | 'white' | 'flat'; 
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 32, variant = 'default' }) => {
  // Use useId to ensure unique gradient IDs in DOM if multiple logos are present
  const uniqueId = React.useId();
  const gradientId = `logo-gradient-${uniqueId.replace(/:/g, '')}`;

  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 32 32" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="PixelForge Logo"
    >
      <defs>
        <linearGradient id={gradientId} x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3B82F6" /> {/* primary-blue */}
          <stop offset="1" stopColor="#8B5CF6" /> {/* secondary-purple */}
        </linearGradient>
      </defs>

      {/* Background Shape */}
      {(variant === 'default' || variant === 'flat') && (
        <rect width="32" height="32" rx="8" fill={`url(#${gradientId})`} />
      )}
      {variant === 'white' && (
        <rect width="32" height="32" rx="8" fill="white" />
      )}

      {/* The 'P' Monogram - Constructed with geometric precision */}
      <g 
        fill={variant === 'default' || variant === 'flat' ? "white" : `url(#${gradientId})`}
      >
        {/* Stem */}
        <path d="M10 8C9.44772 8 9 8.44772 9 9V23C9 23.5523 9.44772 24 10 24H13.5V8H10Z" />
        
        {/* Loop */}
        <path d="M13.5 8H18C21.866 8 25 11.134 25 15C25 18.866 21.866 22 18 22H13.5V8ZM17.5 12H13.5V18H17.5C19.1569 18 20.5 16.6569 20.5 15C20.5 13.3431 19.1569 12 17.5 12Z" />
        
        {/* The 'Pixel' Spark - Symbolizing creation/forging */}
        <rect 
          x="22" 
          y="21" 
          width="3" 
          height="3" 
          rx="0.5" 
          fillOpacity={variant === 'default' ? 0.8 : 1}
        />
      </g>
    </svg>
  );
};