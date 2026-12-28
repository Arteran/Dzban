import { DetailsSection } from '@/components/details/DetailsSection';
import { HeroSection } from '@/components/hero/HeroSection';
import { KilnSection } from '@/components/kiln/KilnSection';
import { OrderSection } from '@/components/order/OrderSection';
import { PartsSection } from '@/components/parts/PartsSection';
import { StageProvider } from '@/context/StageContext';

export default function Home() {
  return (
    <main>
      <StageProvider>
        <HeroSection />
        <KilnSection />
        <DetailsSection />
        <PartsSection />
        <OrderSection />
      </StageProvider>
    </main>
  );
}
