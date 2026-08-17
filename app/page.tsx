import { SolarpunkBackground } from '@/components/animations/SolarpunkBackground';
import {
  Navigation,
  Hero,
  Footer,
  Projects,
} from '@/components/sections';
import { PageTransition } from '@/components/PageTransition';
import { SpotifyNowPlaying } from '@/components/ui/SpotifyNowPlaying';
import { LocationIndicator } from '@/components/ui/LocationIndicator';

export default function Home() {
  return (
    <>
      <SolarpunkBackground />
      <PageTransition>
        <div className="relative z-10">
          <Navigation />
          <main>
            <Hero />
            <Projects />
          </main>
          <Footer />
        </div>
      </PageTransition>
      <SpotifyNowPlaying />
      <LocationIndicator />
    </>
  );
}
