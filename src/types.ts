export interface DonorEntry {
  id: string;
  name: string;
  giftsCount: number;
  totalAmount: number;
  lastGiftAt: string;
  message?: string;
}

export interface GiftPageConfig {
  creatorName: string;
  subtitle: string;
  coverImageUrl: string;
  monthLabel: string;
  prizeTitle: string;
  drawDateLabel: string;
  livepixUrl: string;
  pixKey: string;
  merchantCity: string;
  presetValues: number[];
}

export interface PendingGiftOrder {
  donorName: string;
  email: string;
  phone: string;
  anonymous: boolean;
  message: string;
  unitValue: number;
  quantity: number;
  totalAmount: number;
}

export interface StoredOrderContact {
  id: string;
  donorName: string;
  email: string;
  phone: string;
  totalAmount: number;
  quantity: number;
  message?: string;
  createdAt: string;
}
