import React from 'react';
import { Gift, Minus, Plus, Lock } from 'lucide-react';
import { formatBRL, formatBRLCompact } from '../lib/giftStorage';

interface GiftSelectorCardProps {
  presetValues: number[];
  selectedValue: number;
  quantity: number;
  onSelectValue: (value: number) => void;
  onChangeQuantity: (qty: number) => void;
  onPayClick: () => void;
}

const GiftBoxIllustration: React.FC = () => (
  <svg
    aria-hidden="true"
    className="mx-auto h-14 w-14 drop-shadow-[0_6px_12px_rgba(225,29,116,0.2)]"
    viewBox="0 0 64 64"
    fill="none"
  >
    {/* Ribbon loops */}
    <path
      d="M32 20C27 10 15 9 16 16C16.8 21.5 26 21 32 20Z"
      fill="#F43F5E"
    />
    <path
      d="M32 20C37 10 49 9 48 16C47.2 21.5 38 21 32 20Z"
      fill="#E11D74"
    />
    {/* Gift lid */}
    <rect x="10" y="21" width="44" height="11" rx="4" fill="#FDE047" />
    <rect x="27" y="21" width="10" height="11" fill="#E11D74" />
    {/* Gift body */}
    <rect x="13" y="32" width="38" height="24" rx="4" fill="#FACC15" />
    <rect x="27" y="32" width="10" height="24" fill="#E11D74" />
    {/* Subtle highlight */}
    <rect x="15" y="34" width="6" height="20" rx="2" fill="#FEF08A" fillOpacity="0.55" />
    <rect x="13" y="32" width="38" height="2" fill="#EAB308" fillOpacity="0.5" />
  </svg>
);

export const GiftSelectorCard: React.FC<GiftSelectorCardProps> = ({
  presetValues,
  selectedValue,
  quantity,
  onSelectValue,
  onChangeQuantity,
  onPayClick,
}) => {
  const totalAmount = selectedValue * quantity;

  const handleDecrease = () => {
    if (quantity > 1) {
      onChangeQuantity(quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < 99) {
      onChangeQuantity(quantity + 1);
    }
  };

  return (
    <section aria-labelledby="gift-heading" className="space-y-4">
      {/* Section Heading */}
      <div className="flex items-center gap-2 px-1">
        <Gift className="h-4 w-4 text-[#e11d74]" aria-hidden="true" />
        <h2
          id="gift-heading"
          className="text-sm font-bold text-[#e11d74] sm:text-base"
        >
          Escolha o presentinho
        </h2>
      </div>

      {/* Main Selector Card */}
      <div className="rounded-3xl border border-[#f6d1e0] bg-white px-5 py-7 text-center shadow-[0_8px_30px_rgba(225,29,116,0.08)] sm:px-7 sm:py-8">
        <GiftBoxIllustration />

        <h3 className="mt-3 text-sm font-bold text-[#e11d74] sm:text-[15px]">
          Escolha o valor do presente
        </h3>

        {/* Value Selector Buttons */}
        <div
          role="radiogroup"
          aria-label="Valor do presente"
          className="mt-4 flex flex-wrap items-center justify-center gap-2.5"
        >
          {presetValues.map((value) => {
            const isSelected = value === selectedValue;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectValue(value)}
                className={`min-h-[44px] min-w-[68px] cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold tabular-nums transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e11d74] ${
                  isSelected
                    ? 'bg-[#e11d74] text-white shadow-[0_6px_16px_rgba(225,29,116,0.28)]'
                    : 'border border-[#ebd9e2] bg-white text-[#4b3844] hover:border-[#e11d74]/50 hover:text-[#e11d74]'
                }`}
              >
                {formatBRLCompact(value)}
              </button>
            );
          })}
        </div>

        {/* Quantity Stepper */}
        <div className="mt-7 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={handleDecrease}
            disabled={quantity <= 1}
            aria-label="Diminuir quantidade"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#f5e7ee] text-[#9b7f8e] transition-colors duration-150 hover:bg-[#edd7e2] hover:text-[#6b5261] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e11d74]"
          >
            <Minus className="h-5 w-5" aria-hidden="true" />
          </button>

          <span
            aria-live="polite"
            className="min-w-[2.5ch] text-center text-3xl font-extrabold text-[#241421] tabular-nums"
          >
            {quantity}
          </span>

          <button
            type="button"
            onClick={handleIncrease}
            disabled={quantity >= 99}
            aria-label="Aumentar quantidade"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#e11d74] text-white shadow-[0_4px_12px_rgba(225,29,116,0.3)] transition-all duration-150 hover:bg-[#c21462] active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e11d74]"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Live Total Display */}
        <p
          aria-live="polite"
          className="mt-5 text-3xl font-extrabold tracking-tight text-[#e11d74] tabular-nums"
        >
          {formatBRL(totalAmount)}
        </p>

        {/* Primary Pay Button */}
        <button
          type="button"
          onClick={onPayClick}
          className="mt-6 flex min-h-[50px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-xl bg-[#06c755] px-6 py-3 text-base font-bold text-white shadow-[0_8px_20px_rgba(6,199,85,0.28)] transition-all duration-150 hover:bg-[#05ad49] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06c755]"
        >
          Pagar
        </button>
      </div>

      {/* Secure PIX Caption */}
      <p className="flex items-center justify-center gap-1.5 text-center text-xs font-medium text-[#7c6372]">
        <Lock className="h-3.5 w-3.5 text-[#06c755]" aria-hidden="true" />
        <span>Pagamento seguro via LivePix (PIX)</span>
      </p>
    </section>
  );
};
