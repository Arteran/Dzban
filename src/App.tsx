import Details from './components/Details';
import Hero from './components/Hero';
import Kiln from './components/Kiln';
import { StageProvider } from './context/StageContext';

export default function App() {
  return (
    <main>
      <StageProvider>
        <Hero />
        <Kiln />
        <Details />
      </StageProvider>
    </main>
  );
}
