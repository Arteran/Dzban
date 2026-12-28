import Details from './components/Details';
import Hero from './components/Hero';
import Kiln from './components/Kiln';
import Order from './components/Order';
import Parts from './components/Parts';
import { StageProvider } from './context/StageContext';

export default function App() {
  return (
    <main>
      <StageProvider>
        <Hero />
        <Kiln />
        <Details />
        <Parts />
        <Order />
      </StageProvider>
    </main>
  );
}
