export type BagSize = 'SMALL' | 'MEDIUM' | 'LARGE';
export type VinylColor = 'GOLD' | 'WHITE' | 'BLACK';
export type ExtraType = 'FILLER' | 'FLOWERS' | 'RIBBON' | 'TAG' | 'LIGHTS';

export interface PerfumeDoc {
  id: string;
  name: string;
  sizeMl: number;
  price: number; // ZAR
  inStock: boolean;
  imageUrl?: string;
}

export interface ExtraDoc {
  id: string;
  type: ExtraType;
  name: string;
  price: number; // ZAR
  active: boolean;
}

export interface ReadyGiftDoc {
  id: string;
  title: string;
  description: string;
  perfumeId: string;
  bagSize: BagSize;
  extrasIds: string[];
  basePrice: number; // ZAR
  active: boolean;
  imageUrl?: string;
}

export interface Personalization {
  name?: string;
  message?: string;
  vinylColor?: VinylColor;
}

export interface BuildBagConfig {
  bagSize: BagSize;
  perfumeId: string;
  extras: string[]; // extra ids
  personalization: Personalization;
  notes?: string;
}

export interface CartItem {
  id: string;
  type: 'READY' | 'CUSTOM';
  title: string;
  config: BuildBagConfig;
  price: number; // ZAR
  qty: number;
}
