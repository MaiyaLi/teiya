import React from 'react';
import { TeiyaSymbol } from './TeiyaSymbol';

export interface TeiyaLogoProps {
  /** Size of the symbol or lockup */
  size?: number;
  /** Additional CSS class names */
  className?: string;
  /** Whether to display the wordmark */
  showText?: boolean;
  /** Display orientation: 'horizontal' or 'vertical' */
  orientation?: 'horizontal' | 'vertical';
  /** Visual variant: 'adaptive' | 'light' | 'dark' */
  variant?: 'adaptive' | 'light' | 'dark';
  /** Tagline text or boolean to toggle tagline */
  tagline?: string | boolean;
  /** Whether to use the exact official full lockup image asset */
  useOfficialHeroLockup?: boolean;
  /** Click handler */
  onClick?: () => void;
}

/**
 * TeiyaLogo
 * 
 * Reusable official brand logo component for Teiya.
 * Directly integrates the official reference logo image, preserving original
 * proportions, gradients, organic wing/seed geometry, and typography.
 */
export const TeiyaLogo: React.FC<TeiyaLogoProps> = ({
  size = 32,
  className = '',
  showText = false,
  orientation = 'horizontal',
  variant = 'adaptive',
  tagline = true,
  useOfficialHeroLockup = false,
  onClick,
}) => {
  const isVertical = orientation === 'vertical';
  const defaultTaglineText = 'A little care in every day.';
  const taglineText = typeof tagline === 'string' ? tagline : defaultTaglineText;
  const showTagline = tagline !== false;

  // If using the official raster lockup directly (for splash & hero sections)
  if (useOfficialHeroLockup) {
    return (
      <div
        onClick={onClick}
        className={`inline-flex flex-col items-center select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
      >
        <div
          style={{ width: size, maxWidth: '100%' }}
          className="relative flex items-center justify-center p-2 rounded-3xl"
        >
          <img
            src="/assets/images/teiya_hero_lockup.png"
            alt="Teiya — A little care in every day."
            width={size}
            height={Math.round(size * 1.04)}
            className="w-full h-auto object-contain dark:bg-white/5 dark:p-3 dark:rounded-3xl"
            loading="eager"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`inline-flex ${
        isVertical ? 'flex-col items-center text-center' : 'items-center'
      } gap-2.5 ${onClick ? 'cursor-pointer select-none' : ''} ${className}`}
    >
      {/* Official Standalone Symbol */}
      <TeiyaSymbol
        size={size}
        variant={variant}
      />

      {/* Wordmark and Tagline */}
      {showText && (
        <div className={`flex flex-col min-w-0 ${isVertical ? 'items-center mt-1.5' : 'justify-center'}`}>
          <span
            className={`font-bold tracking-tight text-[#20283A] dark:text-[#F4F6FC] leading-none ${
              isVertical
                ? 'text-2xl sm:text-3xl'
                : size >= 36
                ? 'text-lg sm:text-xl'
                : 'text-sm sm:text-base'
            }`}
          >
            Teiya
          </span>

          {showTagline && (
            <span
              className={`text-[#7C8497] dark:text-[#AAB4C8] tracking-tight leading-tight truncate font-medium ${
                isVertical
                  ? 'text-xs sm:text-sm mt-1 max-w-[240px]'
                  : 'text-[10px] sm:text-[11px] mt-0.5 hidden xs:inline'
              }`}
            >
              {taglineText}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
