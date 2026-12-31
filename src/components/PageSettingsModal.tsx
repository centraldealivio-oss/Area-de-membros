import React, { useEffect, useState } from 'react';
import { X, Upload, RotateCcw } from 'lucide-react';
import { GiftPageConfig } from '../types';

interface PageSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: GiftPageConfig;
  onSaveConfig: (next: GiftPageConfig) => void;
  onResetRanking: () => void;
}

export const PageSettingsModal: React.FC<PageSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  onResetRanking,
}) => {
  const [draft, setDraft] = useState<GiftPageConfig>(config);
  const [presetsText, setPresetsText] = useState(config.presetValues.join(', '));
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(config);
    setPresetsText(config.presetValues.join(', '));
    setConfirmReset(false);
  }, [isOpen, config]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, coverImageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPresets = presetsText
      .split(',')
      .map((s) => Number(s.trim().replace(',', '.')))
      .filter((n) => Number.isFinite(n) && n > 0)
      .slice(0, 6);

    onSaveConfig({
      ...draft,
      creatorName: draft.creatorName.trim() || 'GEOVANNA LOPES',
      subtitle: draft.subtitle.trim() || 'Mande um presentinho e apareça no ranking!',
      monthLabel: draft.monthLabel.trim() || 'Dezembro/2026',
      prizeTitle: draft.prizeTitle.trim() || 'videochamada exclusiva',
      drawDateLabel: draft.drawDateLabel.trim() || '31 de Dezembro de 2026',
      livepixUrl: draft.livepixUrl.trim() || 'https://livepix.gg/dudixslima',
      pixKey: draft.pixKey.trim(),
      merchantCity: draft.merchantCity.trim() || 'Sao Paulo',
      presetValues: parsedPresets.length >= 2 ? parsedPresets : config.presetValues,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#241421]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-soft-up relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 text-[#241421] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar configurações"
          className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#6b5261] transition-colors hover:bg-[#ffe4ee] hover:text-[#e11d74]"
        >
          <X className="h-5 w-5" />
        </button>

        <h2
          id="settings-modal-title"
          className="pr-10 text-xl font-extrabold text-[#241421]"
        >
          Personalizar página
        </h2>
        <p className="mt-1 text-xs text-[#6b5261]">
          Ajuste o nome, foto de capa, prêmio e chave PIX. As alterações ficam salvas neste navegador.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4b3844]">
                Nome exibido
              </label>
              <input
                type="text"
                value={draft.creatorName}
                onChange={(e) => setDraft({ ...draft, creatorName: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#e7cdd8] px-3.5 py-2 text-sm focus:border-[#e11d74] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4b3844]">
                Mês do ranking
              </label>
              <input
                type="text"
                value={draft.monthLabel}
                onChange={(e) => setDraft({ ...draft, monthLabel: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#e7cdd8] px-3.5 py-2 text-sm focus:border-[#e11d74] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4b3844]">
              Subtítulo do topo
            </label>
            <input
              type="text"
              value={draft.subtitle}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              className="min-h-[42px] w-full rounded-xl border border-[#e7cdd8] px-3.5 py-2 text-sm focus:border-[#e11d74] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#4b3844]">
              Foto de capa (URL ou enviar do dispositivo)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.coverImageUrl}
                onChange={(e) => setDraft({ ...draft, coverImageUrl: e.target.value })}
                placeholder="https://... ou envie um arquivo"
                className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-[#e7cdd8] px-3.5 py-2 text-sm focus:border-[#e11d74] focus:outline-none"
              />
              <label className="flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#ffe4ee] px-3.5 text-xs font-bold text-[#e11d74] transition-colors hover:bg-[#fbd1e2]">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Enviar</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            {draft.coverImageUrl && (
              <button
                type="button"
                onClick={() => setDraft({ ...draft, coverImageUrl: '' })}
                className="cursor-pointer text-xs font-medium text-[#7c6372] underline hover:text-[#e11d74]"
              >
                Remover foto personalizada
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4b3844]">
                Prêmio do 1º lugar
              </label>
              <input
                type="text"
                value={draft.prizeTitle}
                onChange={(e) => setDraft({ ...draft, prizeTitle: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#e7cdd8] px-3.5 py-2 text-sm focus:border-[#e11d74] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4b3844]">
                Data de apuração
              </label>
              <input
                type="text"
                value={draft.drawDateLabel}
                onChange={(e) => setDraft({ ...draft, drawDateLabel: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#e7cdd8] px-3.5 py-2 text-sm focus:border-[#e11d74] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4b3844]">
              Link de pagamento (LivePix)
            </label>
            <input
              type="url"
              value={draft.livepixUrl}
              onChange={(e) => setDraft({ ...draft, livepixUrl: e.target.value })}
              placeholder="https://livepix.gg/dudixslima"
              className="min-h-[42px] w-full rounded-xl border border-[#e7cdd8] px-3.5 py-2 text-sm focus:border-[#e11d74] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4b3844]">
              Valores rápidos (separados por vírgula)
            </label>
            <input
              type="text"
              value={presetsText}
              onChange={(e) => setPresetsText(e.target.value)}
              placeholder="1, 25, 50, 100"
              className="min-h-[42px] w-full rounded-xl border border-[#e7cdd8] px-3.5 py-2 text-sm tabular-nums focus:border-[#e11d74] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f6e2ea] pt-4">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#7c6372] transition-colors hover:text-[#e11d74]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restaurar ranking inicial</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetRanking();
                    setConfirmReset(false);
                  }}
                  className="min-h-[38px] cursor-pointer rounded-lg bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700"
                >
                  Confirmar reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[38px] cursor-pointer rounded-lg px-2 text-xs font-medium text-[#6b5261] hover:text-[#241421]"
                >
                  Cancelar
                </button>
              </div>
            )}

            <button
              type="submit"
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#e11d74] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#c21462]"
            >
              Salvar alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
