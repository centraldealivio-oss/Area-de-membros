import React, { useState } from 'react';
import { Trophy, Video, ChevronDown, ChevronUp, Gift } from 'lucide-react';
import { DonorEntry, GiftPageConfig } from '../types';
import { formatBRL } from '../lib/giftStorage';

interface RankingSectionProps {
  donors: DonorEntry[];
  config: GiftPageConfig;
  highlightedDonorId: string | null;
}

const MedalBadge: React.FC<{ rank: number }> = ({ rank }) => {
  if (rank === 1) {
    return (
      <span
        aria-label="1º lugar"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFE066] to-[#E6A800] text-sm font-extrabold text-[#5C3D00] shadow-sm"
      >
        1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span
        aria-label="2º lugar"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#E7EEF5] to-[#B5C4D4] text-sm font-extrabold text-[#334155] shadow-sm"
      >
        2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span
        aria-label="3º lugar"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#F6C394] to-[#C87A3F] text-sm font-extrabold text-[#4E2A0B] shadow-sm"
      >
        3
      </span>
    );
  }
  return (
    <span
      aria-label={`${rank}º lugar`}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FCE6F0] text-sm font-bold text-[#E11D74] tabular-nums"
    >
      {rank}
    </span>
  );
};

export const RankingSection: React.FC<RankingSectionProps> = ({
  donors,
  config,
  highlightedDonorId,
}) => {
  const [showAll, setShowAll] = useState(false);
  const [expandedDonorId, setExpandedDonorId] = useState<string | null>(null);

  const visibleDonors = showAll ? donors : donors.slice(0, 6);
  const hasMore = donors.length > 6;

  const getRowClass = (rank: number, isHighlighted: boolean) => {
    if (isHighlighted) {
      return 'bg-[#ffe4ee]';
    }
    if (rank === 1) return 'bg-[#fff9e6]';
    if (rank === 2) return 'bg-[#f1f7ff]';
    if (rank === 3) return 'bg-[#fff4ea]';
    return 'bg-white hover:bg-[#fff9fb]';
  };

  return (
    <section aria-labelledby="ranking-heading" className="space-y-4">
      {/* Section Heading */}
      <div className="flex items-center gap-2 px-1">
        <Trophy className="h-4 w-4 text-[#d97706]" aria-hidden="true" />
        <h2
          id="ranking-heading"
          className="text-sm font-bold text-[#e11d74] sm:text-base"
        >
          Ranking do mês
        </h2>
      </div>

      {/* Promo Card: Videochamada exclusiva */}
      <div className="rounded-3xl border border-[#f7bfd6] bg-[#ffe4ee] px-6 py-6 text-center shadow-[0_6px_24px_rgba(225,29,116,0.06)]">
        <div
          aria-hidden="true"
          className="mb-3 flex items-center justify-center gap-2.5"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 text-[#3c2432] shadow-xs">
            <Video className="h-5 w-5" />
          </span>
          <svg
            className="h-7 w-7 text-[#e11d74]"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>

        <p className="mx-auto max-w-md text-sm leading-relaxed text-[#4f3846] sm:text-[15px]">
          O{' '}
          <strong className="font-bold text-[#e11d74]">
            1º colocado do ranking
          </strong>{' '}
          no último dia do mês ganha uma{' '}
          <strong className="font-bold text-[#e11d74]">
            {config.prizeTitle}
          </strong>{' '}
          com a {config.creatorName}. Dê presentinhos, suba no ranking e concorra!
        </p>

        <div className="mt-4">
          <span className="inline-block rounded-lg bg-[#e11d74] px-4 py-1.5 text-xs font-bold text-white shadow-xs">
            Apuração: {config.drawDateLabel}
          </span>
        </div>
      </div>

      {/* Leaderboard Card: Top Presenteadores */}
      <div className="overflow-hidden rounded-3xl border border-[#f6d1e0] bg-white shadow-[0_8px_30px_rgba(225,29,116,0.08)]">
        {/* Magenta Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-[#d8166b] to-[#ef2b83] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-200" aria-hidden="true" />
            <h3 className="text-sm font-bold sm:text-[15px]">
              Top Presenteadores
            </h3>
          </div>
          <span className="text-xs font-medium text-pink-100 sm:text-sm">
            {config.monthLabel}
          </span>
        </div>

        {/* Rows */}
        {visibleDonors.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-[#6b5261]">
              Nenhum presentinho enviado ainda neste mês.
            </p>
            <p className="mt-1 text-xs text-[#8d7282]">
              Seja o primeiro a aparecer no ranking!
            </p>
          </div>
        ) : (
          <ol className="divide-y divide-[#f8e4ec]">
            {visibleDonors.map((donor, idx) => {
              const rank = idx + 1;
              const isTopThree = rank <= 3;
              const isHighlighted = donor.id === highlightedDonorId;
              const hasMessage = Boolean(donor.message && donor.message.trim());
              const isExpanded = expandedDonorId === donor.id;

              return (
                <li
                  key={donor.id}
                  className={`transition-colors duration-200 ${getRowClass(rank, isHighlighted)}`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (hasMessage) {
                        setExpandedDonorId(isExpanded ? null : donor.id);
                      }
                    }}
                    disabled={!hasMessage}
                    className={`flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3 text-left sm:px-5 ${
                      hasMessage ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <MedalBadge rank={rank} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#241421] sm:text-[15px]">
                          {donor.name}
                          {isHighlighted && (
                            <span className="ml-2 text-xs font-semibold text-[#e11d74]">
                              · novo envio
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#735867] tabular-nums">
                          <span>
                            {donor.giftsCount}{' '}
                            {donor.giftsCount === 1 ? 'Presente' : 'Presentes'}
                          </span>
                          <Gift className="h-3.5 w-3.5 text-[#e11d74]" aria-hidden="true" />
                          {hasMessage && (
                            <span className="text-[#c21462]">· ver recado</span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-extrabold text-[#e11d74] tabular-nums sm:text-[15px]">
                        {formatBRL(donor.totalAmount)}
                      </p>
                      {isTopThree && (
                        <p className="mt-0.5 flex items-center justify-end gap-1 text-[11px] font-medium text-[#6b5261]">
                          <Video className="h-3 w-3 text-[#4b3844]" aria-hidden="true" />
                          <span>concorrendo</span>
                        </p>
                      )}
                    </div>
                  </button>

                  {hasMessage && isExpanded && (
                    <div className="px-5 pb-3.5 pt-0 text-xs leading-relaxed text-[#5b4352]">
                      <div className="rounded-xl bg-white/80 px-3.5 py-2.5 italic">
                        “{donor.message}”
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {/* Expand / Collapse */}
        {hasMore && (
          <div className="border-t border-[#f8e4ec] bg-[#fff9fb] px-4 py-2 text-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-[#e11d74] transition-colors hover:bg-[#ffe4ee]"
            >
              {showAll ? (
                <>
                  <span>Mostrar apenas top 6</span>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>Ver todos ({donors.length})</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
