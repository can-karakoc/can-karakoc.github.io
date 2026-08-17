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
import { Mycelium } from '@/components/mycelium';

export default function Home() {
  return (
    <>
      <SolarpunkBackground />
      <PageTransition>
        <div className="relative z-10">
          <Navigation />
          <main>
            <Hero />

            {/* Mycelium transition section */}
            <section className="relative min-h-[60vh] overflow-hidden flex items-center justify-center">
              <Mycelium
                variant="svg"
                color="var(--color-sage)"
                opacity={0.7}
                triggerOnScroll={true}
              />
              <div className="relative z-10 text-center px-6">
                <h2
                  className="font-extrabold"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(32px, 5vw, 64px)',
                    letterSpacing: '-0.03em',
                    color: 'var(--color-ink)',
                  }}
                >
                  Growing Ideas
                </h2>
              </div>
            </section>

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
