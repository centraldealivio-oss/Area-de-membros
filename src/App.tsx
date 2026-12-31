import React, { useEffect, useState } from 'react';
import { DonorEntry, GiftPageConfig, PendingGiftOrder } from './types';
import {
  loadConfig,
  loadDonors,
  resetDonors,
  saveConfig,
  saveDonors,
  saveOrderContact,
  sortDonors,
} from './lib/giftStorage';
import { GiftHero } from './components/GiftHero';
import { RankingSection } from './components/RankingSection';
import { GiftSelectorCard } from './components/GiftSelectorCard';
import { PixCheckoutModal } from './components/PixCheckoutModal';
import { PageSettingsModal } from './components/PageSettingsModal';

export default function App() {
  const [config, setConfig] = useState<GiftPageConfig>(() => loadConfig());
  const [donors, setDonors] = useState<DonorEntry[]>(() => loadDonors());
  const [selectedValue, setSelectedValue] = useState<number>(() => {
    const initial = loadConfig();
    return initial.presetValues.includes(25)
      ? 25
      : initial.presetValues[Math.min(1, initial.presetValues.length - 1)];
  });
  const [quantity, setQuantity] = useState<number>(1);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [highlightedDonorId, setHighlightedDonorId] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Dar Presentinho para ${config.creatorName}`;
  }, [config.creatorName]);

  useEffect(() => {
    if (!config.presetValues.includes(selectedValue)) {
      setSelectedValue(
        config.presetValues.includes(25) ? 25 : config.presetValues[0]
      );
    }
  }, [config.presetValues, selectedValue]);

  const handleSaveConfig = (next: GiftPageConfig) => {
    setConfig(next);
    saveConfig(next);
  };

  const handleConfirmGift = (order: PendingGiftOrder): number => {
    const normalized = order.donorName.trim().toLowerCase();
    const nowIso = new Date().toISOString();

    const existing = donors.find(
      (d) =>
        !order.anonymous &&
        normalized.length > 0 &&
        d.name.trim().toLowerCase() === normalized
    );

    let targetId: string;
    let updated: DonorEntry[];

    if (existing) {
      targetId = existing.id;
      updated = donors.map((d) =>
        d.id === existing.id
          ? {
              ...d,
              giftsCount: d.giftsCount + order.quantity,
              totalAmount: d.totalAmount + order.totalAmount,
              lastGiftAt: nowIso,
              message: order.message || d.message,
            }
          : d
      );
    } else {
      targetId = `gift-${Date.now()}`;
      updated = [
        ...donors,
        {
          id: targetId,
          name: order.donorName || 'Anônimo',
          giftsCount: order.quantity,
          totalAmount: order.totalAmount,
          lastGiftAt: nowIso,
          message: order.message || undefined,
        },
      ];
    }

    const sorted = sortDonors(updated);
    setDonors(sorted);
    saveDonors(sorted);
    saveOrderContact({
      id: `contact-${Date.now()}`,
      donorName: order.donorName || 'Anônimo',
      email: order.email,
      phone: order.phone,
      totalAmount: order.totalAmount,
      quantity: order.quantity,
      message: order.message || undefined,
      createdAt: nowIso,
    });
    setHighlightedDonorId(targetId);
    setQuantity(1);

    const rankIndex = sorted.findIndex((d) => d.id === targetId);
    return rankIndex >= 0 ? rankIndex + 1 : sorted.length;
  };

  const handleResetRanking = () => {
    const fresh = resetDonors();
    setDonors(fresh);
    setHighlightedDonorId(null);
  };

  return (
    <div className="min-h-screen bg-[#fff2f6] text-[#241421]">
      {/* Curved Hero Banner */}
      <GiftHero
        creatorName={config.creatorName}
        subtitle={config.subtitle}
        coverImageUrl={config.coverImageUrl}
      />

      {/* Main Content: Single column on mobile (matches screenshot), balanced 2-column on desktop */}
      <main className="mx-auto max-w-[960px] px-4 pb-16 pt-4 sm:px-6 sm:pt-6">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <RankingSection
              donors={donors}
              config={config}
              highlightedDonorId={highlightedDonorId}
            />
          </div>

          <div className="lg:sticky lg:top-8 lg:col-span-5">
            <GiftSelectorCard
              presetValues={config.presetValues}
              selectedValue={selectedValue}
              quantity={quantity}
              onSelectValue={setSelectedValue}
              onChangeQuantity={setQuantity}
              onPayClick={() => setIsCheckoutOpen(true)}
            />
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#f6d8e4] px-4 py-6 text-center text-xs text-[#7c6372]">
        <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <span>{config.creatorName}</span>
          <span aria-hidden="true">·</span>
          <span>Ranking {config.monthLabel}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="cursor-pointer font-medium text-[#c21462] underline-offset-4 hover:underline"
          >
            Personalizar página
          </button>
        </div>
      </footer>

      {/* PIX Checkout Modal */}
      <PixCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        config={config}
        donors={donors}
        unitValue={selectedValue}
        quantity={quantity}
        onConfirmGift={handleConfirmGift}
      />

      {/* Creator Customization Modal */}
      <PageSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        onSaveConfig={handleSaveConfig}
        onResetRanking={handleResetRanking}
      />
    </div>
  );
}
