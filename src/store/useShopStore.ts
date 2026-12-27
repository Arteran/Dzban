import { useMemo } from 'react';
import { create } from 'zustand';
import { getGlaze, MELTING_TEMPERATURE } from '../data/glazes';
import { VASES } from '../data/vases';
import type { KilnStatus, OrderStatus } from '../types/shop';

interface ShopState {
  vaseIndex: number;
  kilnStatus: KilnStatus;
  firedTemperature: number | null;
  seamCount: number;
  orderStatus: OrderStatus;
}

interface ShopActions {
  selectVase: (index: number) => void;
  startFiring: () => void;
  finishFiring: (temperature: number) => void;
  addSeam: () => void;
  openOrder: () => void;
  sendOrder: () => void;
  resetOrder: () => void;
}

const RAW_VASE: Omit<ShopState, 'vaseIndex'> = {
  kilnStatus: 'idle',
  firedTemperature: null,
  seamCount: 0,
  orderStatus: 'idle',
};

/** Нижче цього ваза ледь нагрілась: вважаємо, що кнопку просто зачепили */
const ACCIDENTAL_PRESS_TEMPERATURE = 60;

export const useShopStore = create<ShopState & ShopActions>()((set, get) => ({
  vaseIndex: 0,
  ...RAW_VASE,

  selectVase: (vaseIndex) => {
    if (vaseIndex !== get().vaseIndex) set({ vaseIndex, ...RAW_VASE });
  },

  startFiring: () => set({ ...RAW_VASE, kilnStatus: 'heating' }),

  finishFiring: (temperature) => {
    if (temperature >= MELTING_TEMPERATURE) {
      set({ kilnStatus: 'fired', firedTemperature: temperature });
      return;
    }
    set({ kilnStatus: temperature > ACCIDENTAL_PRESS_TEMPERATURE ? 'tooCold' : 'idle' });
  },

  addSeam: () => set((state) => ({ seamCount: state.seamCount + 1, orderStatus: 'idle' })),

  openOrder: () => set({ orderStatus: 'filling' }),
  sendOrder: () => set({ orderStatus: 'sent' }),
  resetOrder: () => set({ orderStatus: 'idle' }),
}));

export const useSelectedVase = () => useShopStore((state) => VASES[state.vaseIndex]);

/** Глазур, яку запік відвідувач, або типова для цієї вази */
export const useGlaze = () => {
  const vase = useSelectedVase();
  const firedTemperature = useShopStore((state) => state.firedTemperature);
  const temperature = firedTemperature ?? vase.defaultTemperature;

  return useMemo(() => getGlaze(temperature), [temperature]);
};
