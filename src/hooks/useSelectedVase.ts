import { VASES } from '@/data/vases';
import { useShopStore } from '@/store/useShopStore';

export function useSelectedVase() {
  return useShopStore((state) => VASES[state.vaseIndex]);
}
