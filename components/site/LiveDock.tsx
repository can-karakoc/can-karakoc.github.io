'use client';

import Counter from '@/components/bits/Counter/Counter';
import { useLondon, useNowPlaying } from '@/lib/live';
import { motion } from '@/lib/motion';
import './site.css';

/**
 * The live corner: London's time and temperature, with the digits rolling over as they change
 * (React Bits Counter), and what is playing on Spotify when something is.
 */
export function LiveDock() {
  const london = useLondon();
  const track = useNowPlaying();
  const digit = { ...motion.digits, minDigits: 2 };

  return (
    <div className="dock" aria-label="Live">
      {track?.isPlaying && track.title && (
        <a className="dock-pill dock-track-pill" href={track.songUrl} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">♪</span>
          <span className="dock-track">
            {track.title}
            <span className="dock-muted"> · {track.artist}</span>
          </span>
        </a>
      )}
      <p className="dock-pill" style={{ margin: 0 }}>
        <span className="dock-dot" aria-hidden="true" />
        <span>London</span>
        {london ? (
          <span className="dock-time" aria-label={`${String(london.hours).padStart(2, '0')}:${String(london.minutes).padStart(2, '0')}`}>
            <Counter value={london.hours} {...digit} />
            <span aria-hidden="true">:</span>
            <Counter value={london.minutes} {...digit} />
          </span>
        ) : (
          <span className="dock-muted">--:--</span>
        )}
        {london?.tempC != null && (
          <span className="dock-muted">
            <Counter value={Math.round(london.tempC)} {...motion.digits} suffix="°" />
          </span>
        )}
      </p>
    </div>
  );
}
