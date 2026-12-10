import React from 'react';

export interface TeiyaSymbolProps {
  /** Size in pixels (width and height) */
  size?: number;
  /** Additional CSS class names */
  className?: string;
  /** Visual presentation mode: adaptive (light/dark automatically), light, dark, midnight, or symbol */
  variant?: 'adaptive' | 'light' | 'dark' | 'midnight' | 'symbol';
  /** Accessibility label */
  alt?: string;
  /** Optional click handler */
  onClick?: () => void;
}

/**
 * TeiyaSymbol
 * 
 * Official Teiya brand mark integration directly referencing the official
 * uploaded brand asset. Renders with exact proportions, soft periwinkle
 * and lavender gradients, and matching light/dark mode icon variants.
 */
export const TeiyaSymbol: React.FC<TeiyaSymbolProps> = ({
  size = 32,
  className = '',
  variant = 'adaptive',
  alt = 'Teiya Official Logo',
  onClick,
}) => {
  // Official cropped assets
  const lightIcon = '/assets/images/teiya_app_icon_light.png';
  const darkIcon = '/assets/images/teiya_app_icon_dark.png';
  const midnightIcon = '/assets/images/teiya_app_icon_midnight.png';
  const symbolOnly = '/assets/images/teiya_symbol_clean.png';

  const baseImageProps = {
    alt,
    width: size,
    height: size,
    style: { width: size, height: size },
    loading: 'eager' as const,
  };

  if (variant === 'light') {
    return (
      <img
        src={lightIcon}
        {...baseImageProps}
        onClick={onClick}
        className={`object-contain rounded-2xl shrink-0 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      />
    );
  }

  if (variant === 'dark') {
    return (
      <img
        src={darkIcon}
        {...baseImageProps}
        onClick={onClick}
        className={`object-contain rounded-2xl shrink-0 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      />
    );
  }

  if (variant === 'midnight') {
    return (
      <img
        src={midnightIcon}
        {...baseImageProps}
        onClick={onClick}
        className={`object-contain rounded-2xl shrink-0 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      />
    );
  }

  if (variant === 'symbol') {
    return (
      <img
        src={symbolOnly}
        {...baseImageProps}
        onClick={onClick}
        className={`object-contain shrink-0 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      />
    );
  }

  // Adaptive (default): Light squircle in light mode, Dark squircle in dark mode
  return (
    <div
      onClick={onClick}
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <img
        src={lightIcon}
        {...baseImageProps}
        className="object-contain rounded-2xl dark:hidden drop-shadow-2xs"
      />
      <img
        src={darkIcon}
        {...baseImageProps}
        className="object-contain rounded-2xl hidden dark:block drop-shadow-2xs"
      />
    </div>
  );
};
