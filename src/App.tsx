import { BagDrawer } from './components/BagDrawer';
import { DragFollower } from './components/DragFollower';
import { FlavourMarquee } from './components/FlavourMarquee';
import { Header } from './components/Header';
import { IngredientsSection } from './components/IngredientsSection';
import { MenuSection } from './components/MenuSection';
import { NewsletterFooter } from './components/NewsletterFooter';
import { ShakeHero } from './components/ShakeHero';
import { Story } from './components/Story';
import { useEffect } from 'react';
import { useStore } from './lib/store';
import { initSectionMotion } from './motion/sections';
import { initSmoothScroll } from './motion/smooth';

export default function App() {
  const announcement = useStore((s) => s.announcement);
  useEffect(() => {
    const stopSmooth = initSmoothScroll();
    const stopMotion = initSectionMotion();
    return () => {
      stopMotion();
      stopSmooth();
    };
  }, []);
  return (
    <>
      <a className="skip" href="#menu">
        Skip to the menu
      </a>
      <Header />
      <main>
        <ShakeHero />
        <MenuSection />
        <IngredientsSection />
        <FlavourMarquee />
        <Story />
      </main>
      <NewsletterFooter />
      <BagDrawer />
      <DragFollower />
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}
