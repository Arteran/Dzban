import { useMemo } from 'react';
import { getGlaze } from '@/data/glazes';
import { useShopStore } from '@/store/useShopStore';
import { useSelectedVase } from './useSelectedVase';

/** Глазур, яку запік відвідувач, або типова для цієї вази */
export function useGlaze() {
  const { defaultTemperature } = useSelectedVase();
  const firedTemperature = useShopStore((state) => state.firedTemperature);
  const temperature = firedTemperature ?? defaultTemperature;

  return useMemo(() => getGlaze(temperature), [temperature]);
}
