import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  CheckCircle2,
  Trophy,
  ExternalLink,
  Copy,
  Check,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { DonorEntry, GiftPageConfig, PendingGiftOrder } from '../types';
import {
  formatBRL,
  getSafeLivepixUrl,
  predictRankPosition,
} from '../lib/giftStorage';

interface PixCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: GiftPageConfig;
  donors: DonorEntry[];
  unitValue: number;
  quantity: number;
  onConfirmGift: (order: PendingGiftOrder) => number;
}

type CheckoutStep = 'details' | 'redirect';

function formatBrazilianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export const PixCheckoutModal: React.FC<PixCheckoutModalProps> = ({
  isOpen,
  onClose,
  config,
  donors,
  unitValue,
  quantity,
  onConfirmGift,
}) => {
  const [step, setStep] = useState<CheckoutStep>('details');
  const [donorName, setDonorName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
  }>({});
  const [finalRank, setFinalRank] = useState<number | null>(null);
  const [copiedAmount, setCopiedAmount] = useState(false);

  const totalAmount = unitValue * quantity;
  const effectiveName = anonymous ? 'Anônimo' : donorName.trim();
  const safeLivepixUrl = getSafeLivepixUrl(config.livepixUrl);

  const predictedRank = useMemo(
    () => predictRankPosition(donors, effectiveName || 'Você', totalAmount),
    [donors, effectiveName, totalAmount]
  );

  useEffect(() => {
    if (!isOpen) return;
    setStep('details');
    setErrors({});
    setFinalRank(null);
    setCopiedAmount(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmitDetails = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; phone?: string } = {};

    if (!anonymous && donorName.trim().length < 2) {
      nextErrors.name = 'Informe seu nome ou apelido para aparecer no ranking.';
    }

    const emailTrimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      nextErrors.email = 'Informe um e-mail válido.';
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      nextErrors.phone = 'Informe um telefone/WhatsApp válido com DDD.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const rank = onConfirmGift({
      donorName: effectiveName || 'Anônimo',
      email: emailTrimmed,
      phone: formatBrazilianPhone(phone),
      anonymous,
      message: message.trim().slice(0, 180),
      unitValue,
      quantity,
      totalAmount,
    });
    setFinalRank(rank);
    setStep('redirect');
  };

  const handleCopyAmount = async () => {
    const formatted = totalAmount.toFixed(2).replace('.', ',');
    try {
      await navigator.clipboard.writeText(formatted);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formatted;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedAmount(true);
    setTimeout(() => setCopiedAmount(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pix-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#241421]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-soft-up relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 text-[#241421] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela de pagamento"
          className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#6b5261] transition-colors hover:bg-[#ffe4ee] hover:text-[#e11d74]"
        >
          <X className="h-5 w-5" />
        </button>

        {step === 'details' && (
          <form onSubmit={handleSubmitDetails} noValidate className="space-y-4">
            <div className="pr-10">
              <p className="text-xs font-semibold text-[#e11d74]">
                Presentinho para {config.creatorName}
              </p>
              <h2
                id="pix-modal-title"
                className="mt-0.5 text-xl font-extrabold text-[#241421]"
              >
                Complete seus dados para continuar
              </h2>
            </div>

            {/* Order summary row */}
            <div className="flex items-center justify-between rounded-2xl bg-[#fff2f6] px-4 py-3 text-sm">
              <span className="font-medium text-[#5b4352] tabular-nums">
                {quantity} {quantity === 1 ? 'presentinho' : 'presentinhos'} ×{' '}
                {formatBRL(unitValue)}
              </span>
              <span className="text-base font-extrabold text-[#e11d74] tabular-nums">
                {formatBRL(totalAmount)}
              </span>
            </div>

            {/* Name input */}
            <div className="space-y-1.5">
              <label
                htmlFor="donor-name-input"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#241421]"
              >
                <User className="h-3.5 w-3.5 text-[#e11d74]" aria-hidden="true" />
                <span>Nome ou apelido para o ranking</span>
              </label>
              <input
                id="donor-name-input"
                type="text"
                maxLength={40}
                disabled={anonymous}
                value={anonymous ? 'Anônimo' : donorName}
                onChange={(e) => {
                  setDonorName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Ex: Lucas, Rafael..."
                autoFocus
                className="min-h-[46px] w-full rounded-xl border border-[#e7cdd8] bg-white px-4 py-2.5 text-sm text-[#241421] placeholder-[#9c8291] transition-colors focus:border-[#e11d74] focus:outline-none disabled:bg-[#f7eef2] disabled:text-[#7c6372]"
              />
              {errors.name && (
                <p className="text-xs font-medium text-rose-600">{errors.name}</p>
              )}

              <label className="flex min-h-[32px] cursor-pointer items-center gap-2 text-xs font-medium text-[#5b4352]">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => {
                    setAnonymous(e.target.checked);
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  className="h-4 w-4 accent-[#e11d74]"
                />
                <span>Prefiro aparecer como Anônimo no ranking</span>
              </label>
            </div>

            {/* Email input */}
            <div className="space-y-1.5">
              <label
                htmlFor="donor-email-input"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#241421]"
              >
                <Mail className="h-3.5 w-3.5 text-[#e11d74]" aria-hidden="true" />
                <span>Seu e-mail</span>
              </label>
              <input
                id="donor-email-input"
                type="email"
                autoComplete="email"
                maxLength={120}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="seuemail@exemplo.com"
                className="min-h-[46px] w-full rounded-xl border border-[#e7cdd8] bg-white px-4 py-2.5 text-sm text-[#241421] placeholder-[#9c8291] transition-colors focus:border-[#e11d74] focus:outline-none"
              />
              {errors.email && (
                <p className="text-xs font-medium text-rose-600">{errors.email}</p>
              )}
            </div>

            {/* Phone input */}
            <div className="space-y-1.5">
              <label
                htmlFor="donor-phone-input"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#241421]"
              >
                <Phone className="h-3.5 w-3.5 text-[#e11d74]" aria-hidden="true" />
                <span>Seu telefone / WhatsApp</span>
              </label>
              <input
                id="donor-phone-input"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={15}
                value={phone}
                onChange={(e) => {
                  setPhone(formatBrazilianPhone(e.target.value));
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="(11) 99999-9999"
                className="min-h-[46px] w-full rounded-xl border border-[#e7cdd8] bg-white px-4 py-2.5 text-sm tabular-nums text-[#241421] placeholder-[#9c8291] transition-colors focus:border-[#e11d74] focus:outline-none"
              />
              {errors.phone && (
                <p className="text-xs font-medium text-rose-600">{errors.phone}</p>
              )}
            </div>

            {/* Optional message */}
            <div className="space-y-1.5">
              <label
                htmlFor="donor-message-input"
                className="block text-sm font-semibold text-[#241421]"
              >
                Recado opcional
              </label>
              <textarea
                id="donor-message-input"
                rows={2}
                maxLength={180}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Deixe uma mensagem curta..."
                className="w-full resize-none rounded-xl border border-[#e7cdd8] bg-white px-4 py-2.5 text-sm text-[#241421] placeholder-[#9c8291] transition-colors focus:border-[#e11d74] focus:outline-none"
              />
            </div>

            {/* Rank preview */}
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#ffe4ee] px-4 py-3 text-xs font-medium text-[#5b4352]">
              <Trophy
                className="h-4 w-4 shrink-0 text-[#d97706]"
                aria-hidden="true"
              />
              <span>
                Com este presente, seu nome entra em{' '}
                <strong className="font-bold text-[#e11d74] tabular-nums">
                  {predictedRank}º lugar
                </strong>{' '}
                no ranking do mês.
              </span>
            </div>

            <button
              type="submit"
              className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#06c755] px-6 py-3 text-base font-bold text-white shadow-[0_8px_20px_rgba(6,199,85,0.28)] transition-all duration-150 hover:bg-[#05ad49]"
            >
              <span>Continuar para o LivePix</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </button>

            <p className="text-center text-[11px] leading-relaxed text-[#7c6372]">
              Seu e-mail e telefone não ficam visíveis publicamente no ranking.
            </p>
          </form>
        )}

        {step === 'redirect' && (
          <div className="space-y-5 py-3 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e8fbf0] text-[#06c755]">
              <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
            </div>

            <div>
              <h2
                id="pix-modal-title"
                className="text-xl font-extrabold text-[#241421]"
              >
                Tudo pronto para pagar!
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5b4352]">
                Seu nome{' '}
                <strong className="text-[#241421]">
                  {effectiveName || 'Anônimo'}
                </strong>{' '}
                foi registrado no ranking. Agora finalize o pagamento de{' '}
                <strong className="text-[#e11d74] tabular-nums">
                  {formatBRL(totalAmount)}
                </strong>{' '}
                no LivePix da {config.creatorName}.
              </p>
            </div>

            {finalRank !== null && (
              <div className="rounded-2xl bg-[#ffe4ee] px-5 py-3 text-sm font-semibold text-[#5b4352]">
                Posição registrada no ranking:{' '}
                <span className="text-base font-extrabold text-[#e11d74] tabular-nums">
                  {finalRank}º lugar
                </span>
              </div>
            )}

            {/* Quick amount copy */}
            <div className="flex items-center justify-between rounded-2xl border border-[#f6d1e0] bg-[#fff9fb] px-4 py-3">
              <div className="text-left">
                <p className="text-[11px] font-medium text-[#7c6372]">
                  Valor escolhido
                </p>
                <p className="text-lg font-extrabold text-[#e11d74] tabular-nums">
                  {formatBRL(totalAmount)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyAmount}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#ffe4ee] px-3.5 py-2 text-xs font-bold text-[#e11d74] transition-colors hover:bg-[#fbd1e2]"
              >
                {copiedAmount ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiar valor</span>
                  </>
                )}
              </button>
            </div>

            {/* External LivePix anchor link (iframe-safe, no window.open) */}
            <a
              href={safeLivepixUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#06c755] px-6 py-3 text-base font-bold text-white shadow-[0_8px_20px_rgba(6,199,85,0.28)] transition-all duration-150 hover:bg-[#05ad49]"
            >
              <span>Ir para o LivePix e pagar</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>

            <p className="truncate text-[11px] text-[#7c6372]">{safeLivepixUrl}</p>

            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl border border-[#ebd9e2] px-6 py-2.5 text-sm font-semibold text-[#5b4352] transition-colors hover:bg-[#fff2f6]"
            >
              Voltar para o ranking
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
