'use client';

import { useEffect, useState } from 'react';

/** London, for the clock and the weather */
const LONDON = { latitude: 51.5074, longitude: -0.1278, timeZone: 'Europe/London' };

export interface LondonNow {
  hours: number;
  minutes: number;
  tempC: number | null;
  /** WMO weather code (see lib/weather.tsx), when known */
  code: number | null;
  isDay: boolean;
}

/** London's time to the minute (computed here, no API) and its temperature (Open-Meteo, keyless) */
export function useLondon(): LondonNow | null {
  const [now, setNow] = useState<LondonNow | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: LONDON.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    let temp: number | null = null;
    let code: number | null = null;
    let isDay = true;
    const read = () => {
      const [h, m] = fmt.format(new Date()).split(':').map(Number);
      setNow({ hours: h, minutes: m, tempC: temp, code, isDay });
    };
    const weather = async () => {
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${LONDON.latitude}&longitude=${LONDON.longitude}&current=temperature_2m,weather_code,is_day&timezone=${encodeURIComponent(LONDON.timeZone)}`,
        );
        if (!res.ok) return;
        const data = await res.json();
        temp = typeof data?.current?.temperature_2m === 'number' ? data.current.temperature_2m : null;
        code = typeof data?.current?.weather_code === 'number' ? data.current.weather_code : null;
        isDay = data?.current?.is_day !== 0;
        read();
      } catch {
        /* no weather: the clock carries on alone */
      }
    };
    read();
    weather();
    const clock = setInterval(read, 15_000);
    const sky = setInterval(weather, 10 * 60_000);
    return () => {
      clearInterval(clock);
      clearInterval(sky);
    };
  }, []);

  return now;
}

export interface Track {
  isPlaying: boolean;
  title?: string;
  artist?: string;
  songUrl?: string;
  albumImageUrl?: string;
}

/** what Spotify says is playing (the existing /api/spotify/now-playing route), every 15 seconds */
export function useNowPlaying(): Track | null {
  const [track, setTrack] = useState<Track | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch('/api/spotify/now-playing');
        if (!res.ok) return;
        const data = await res.json();
        if (alive && data?.title)
          setTrack({ isPlaying: !!data.isPlaying, title: data.title, artist: data.artist, songUrl: data.songUrl, albumImageUrl: data.albumImageUrl });
      } catch {
        /* no music: the dock just shows the place */
      }
    };
    load();
    const id = setInterval(load, 15_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  return track;
}
