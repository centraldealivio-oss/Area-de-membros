import { DonorEntry, GiftPageConfig, StoredOrderContact } from '../types';

const DONORS_STORAGE_KEY = 'presentinhos_donors_v1';
const CONFIG_STORAGE_KEY = 'presentinhos_config_v3';
const CONTACTS_STORAGE_KEY = 'presentinhos_contacts_v1';

export const DEFAULT_LIVEPIX_URL = 'https://livepix.gg/dudixslima';

export const DEFAULT_CONFIG: GiftPageConfig = {
  creatorName: 'GEOVANNA LOPES',
  subtitle: 'Mande um presentinho e apareça no ranking!',
  coverImageUrl: '',
  monthLabel: 'Dezembro/2026',
  prizeTitle: 'videochamada exclusiva',
  drawDateLabel: '31 de Dezembro de 2026',
  livepixUrl: DEFAULT_LIVEPIX_URL,
  pixKey: 'dudixslima',
  merchantCity: 'Sao Paulo',
  presetValues: [1, 25, 50, 100],
};

export const INITIAL_DONORS: DonorEntry[] = [
  {
    id: 'seed-caio',
    name: 'Caio',
    giftsCount: 5,
    totalAmount: 25,
    lastGiftAt: '2026-12-28T18:10:00.000Z',
  },
  {
    id: 'seed-bruno',
    name: 'Bruno',
    giftsCount: 4,
    totalAmount: 20,
    lastGiftAt: '2026-12-27T14:25:00.000Z',
  },
  {
    id: 'seed-carlos',
    name: 'Carlos',
    giftsCount: 3,
    totalAmount: 15,
    lastGiftAt: '2026-12-26T21:05:00.000Z',
  },
  {
    id: 'seed-andre',
    name: 'Andre',
    giftsCount: 2,
    totalAmount: 10,
    lastGiftAt: '2026-12-25T16:40:00.000Z',
  },
  {
    id: 'seed-marcelo',
    name: 'Marcelo',
    giftsCount: 1,
    totalAmount: 5,
    lastGiftAt: '2026-12-24T19:15:00.000Z',
  },
  {
    id: 'seed-pedro-henrique',
    name: 'Pedro Henrique',
    giftsCount: 1,
    totalAmount: 2,
    lastGiftAt: '2026-12-22T12:00:00.000Z',
  },
];

export function sortDonors(donors: DonorEntry[]): DonorEntry[] {
  return [...donors].sort((a, b) => {
    if (b.totalAmount !== a.totalAmount) {
      return b.totalAmount - a.totalAmount;
    }
    if (b.giftsCount !== a.giftsCount) {
      return b.giftsCount - a.giftsCount;
    }
    return new Date(b.lastGiftAt).getTime() - new Date(a.lastGiftAt).getTime();
  });
}

export function loadDonors(): DonorEntry[] {
  try {
    const raw = localStorage.getItem(DONORS_STORAGE_KEY);
    if (!raw) return sortDonors(INITIAL_DONORS);
    const parsed = JSON.parse(raw) as DonorEntry[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return sortDonors(INITIAL_DONORS);
    }
    return sortDonors(parsed);
  } catch {
    return sortDonors(INITIAL_DONORS);
  }
}

export function saveDonors(donors: DonorEntry[]): void {
  try {
    localStorage.setItem(DONORS_STORAGE_KEY, JSON.stringify(donors));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetDonors(): DonorEntry[] {
  const fresh = sortDonors(INITIAL_DONORS);
  saveDonors(fresh);
  return fresh;
}

export function loadConfig(): GiftPageConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<GiftPageConfig>;
    const validPresets =
      Array.isArray(parsed.presetValues) && parsed.presetValues.length >= 2
        ? parsed.presetValues.filter((n) => typeof n === 'number' && n > 0).slice(0, 6)
        : DEFAULT_CONFIG.presetValues;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      presetValues: validPresets.length >= 2 ? validPresets : DEFAULT_CONFIG.presetValues,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(config: GiftPageConfig): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getSafeLivepixUrl(rawUrl: string): string {
  try {
    const parsed = new URL((rawUrl || '').trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Fall back to default LivePix URL
  }
  return DEFAULT_LIVEPIX_URL;
}

export function saveOrderContact(contact: StoredOrderContact): void {
  try {
    const raw = localStorage.getItem(CONTACTS_STORAGE_KEY);
    const list: StoredOrderContact[] = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(list) ? [contact, ...list].slice(0, 200) : [contact];
    localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatBRLCompact(value: number): string {
  if (Number.isInteger(value)) {
    return `R$ ${value}`;
  }
  return formatBRL(value);
}

export function predictRankPosition(
  donors: DonorEntry[],
  donorName: string,
  addedAmount: number
): number {
  const normalized = donorName.trim().toLowerCase();
  const existing = donors.find(
    (d) => normalized.length > 0 && d.name.trim().toLowerCase() === normalized
  );
  const simulated = existing
    ? donors.map((d) =>
        d.id === existing.id
          ? { ...d, totalAmount: d.totalAmount + addedAmount, giftsCount: d.giftsCount + 1 }
          : d
      )
    : [
        ...donors,
        {
          id: '__preview__',
          name: donorName || 'Anônimo',
          giftsCount: 1,
          totalAmount: addedAmount,
          lastGiftAt: new Date().toISOString(),
        },
      ];
  const sorted = sortDonors(simulated);
  const targetId = existing ? existing.id : '__preview__';
  const index = sorted.findIndex((d) => d.id === targetId);
  return index >= 0 ? index + 1 : sorted.length;
}
