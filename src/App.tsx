import Hero from './components/Hero';
import { StageProvider } from './context/StageContext';

export default function App() {
  return (
    <main>
      <StageProvider>
        <Hero />
      </StageProvider>
    </main>
  );
}
