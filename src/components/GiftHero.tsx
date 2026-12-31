import React, { useState } from 'react';
import { Gift } from 'lucide-react';

interface GiftHeroProps {
  creatorName: string;
  subtitle: string;
  coverImageUrl: string;
}

export const GiftHero: React.FC<GiftHeroProps> = ({
  creatorName,
  subtitle,
  coverImageUrl,
}) => {
  const [imgError, setImgError] = useState(false);
  const showCustomCover = Boolean(coverImageUrl.trim()) && !imgError;

  return (
    <header className="relative w-full overflow-hidden bg-[#1e2d34]">
      {/* Background visual layer */}
      <div className="relative w-full pt-16 pb-16 sm:pt-20 sm:pb-20 md:pt-24 md:pb-24">
        {showCustomCover ? (
          <img
            src={coverImageUrl}
            alt={`Capa de ${creatorName}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center blur-[2px] scale-105"
          />
        ) : (
          /* Layered atmospheric studio backdrop matching reference tones (cool slate/teal to warm skin/rose highlights) */
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage: [
                'radial-gradient(ellipse 46% 85% at 24% 25%, rgba(112, 118, 122, 0.72), transparent 72%)',
                'radial-gradient(ellipse 52% 90% at 80% 30%, rgba(12, 128, 166, 0.88), transparent 70%)',
                'radial-gradient(ellipse 30% 70% at 39% 58%, rgba(35, 22, 24, 0.92), transparent 68%)',
                'radial-gradient(ellipse 26% 52% at 45% 68%, rgba(214, 158, 128, 0.52), transparent 70%)',
                'linear-gradient(125deg, #4b555a 0%, #2a1d22 36%, #0c5875 72%, #0a6f92 100%)',
              ].join(', '),
            }}
          />
        )}

        {/* Measured magenta/rose gradient scrim for crisp WCAG AA contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#2a1220]/30 via-[#a51357]/68 to-[#e11d74]"
        />

        {/* Hero centered content */}
        <div className="relative z-10 mx-auto max-w-2xl px-6 text-center">
          {/* Decorative trio of crisp hearts */}
          <div
            aria-hidden="true"
            className="mb-3 flex items-center justify-center gap-3 text-white/95"
          >
            <svg
              className="h-4 w-4 -rotate-12 text-pink-200 drop-shadow-sm"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <svg
              className="h-5 w-5 text-white drop-shadow-sm"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <svg
              className="h-4 w-4 rotate-12 text-pink-200 drop-shadow-sm"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>

          <h1
            className="text-[clamp(1.9rem,4.5vw,2.9rem)] font-extrabold tracking-wide text-white drop-shadow-[0_2px_12px_rgba(36,20,33,0.35)]"
            style={{ textWrap: 'balance' }}
          >
            {creatorName}
          </h1>

          <p className="mt-2 inline-flex flex-wrap items-center justify-center gap-1.5 text-sm font-medium text-pink-50 sm:text-base">
            <span>{subtitle}</span>
            <Gift className="h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
          </p>
        </div>
      </div>

      {/* Smooth arched wave transitioning into #fff2f6 canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mt-8 h-10 w-full sm:-mt-10 sm:h-12 md:-mt-12 md:h-14"
      >
        <svg
          className="block h-full w-full"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0,78 C380,10 1060,10 1440,78 L1440,120 L0,120 Z"
            fill="#fff2f6"
          />
        </svg>
      </div>
    </header>
  );
};
