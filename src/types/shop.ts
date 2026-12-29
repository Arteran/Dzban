import type { Rgb } from './geometry';

export type VaseId = 'wave' | 'heat' | 'snow' | 'night';

export interface GlazeLayers {
  thin: Rgb;
  thick: Rgb;
}

export interface Vase {
  id: VaseId;
  name: string;
  kind: 'Ваза' | 'Миска';
  description: string;
  swatchLabel: string;
  price: string;
  facts: { label: string; value: string }[];
  /** Половина висоти в одиницях сцени */
  halfHeight: number;
  /** Радіуси від денця до вінця */
  profile: number[];
  /** Як сильно відблиск на боках загинається вгорі: 0 — іде за обрисом вази */
  highlightBend: number;
  glaze: GlazeLayers;
  swatch: string;
  field: string;
  nameColor: string;
  textColor: string;
  buttonColor: string;
  buttonTextColor: string;
  shelfScale: number;
  nameTop: string;
  defaultTemperature: number;
}

export interface GlazeTone {
  name: string;
  color: string;
  layers: GlazeLayers;
  /** Тло, на якому ваза стоїть розібраною й готовою */
  field: string;
  fieldText: string;
}

export interface Glaze {
  name: string;
  temperature: number;
  color: Rgb;
  layers: GlazeLayers;
  textColor: string;
  field: Rgb;
  fieldText: string;
}

export interface VasePart {
  title: string;
  text: string;
  /** Де підпис на широкому екрані; на телефоні вони стоять сіткою */
  className: string;
}

export type KilnStatus = 'idle' | 'heating' | 'tooCold' | 'fired';
export type OrderStatus = 'idle' | 'filling' | 'sent';
