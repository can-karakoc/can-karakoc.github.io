'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { describeWeather, WeatherIcon, type WeatherKind } from '@/lib/weather';
import './weather-widget.css';

gsap.registerPlugin(Flip);

/**
 * The current site's location card, in this site's look: a pill of frosted glass with the weather in
 * a glossy orb (coloured by the sky: blue by day, golden around sunrise and sunset, navy at night),
 * which opens into a card with the sun's and the moon's paths across the day (both as bubbles), the
 * time and date, and the weather in detail. Time is worked out in the browser; the weather comes from
 * Open-Meteo (keyless) every ten minutes. GSAP carries the opening and closing (Flip, from pill to
 * card and back).
 */

const LOCATION = { city: 'London', country: 'UK', latitude: 51.5074, longitude: -0.1278, timeZone: 'Europe/London' };

interface Weather {
  tempC: number;
  feelsC: number;
  humidity: number;
  windKph: number;
  code: number;
  isDay: boolean;
  /** "YYYY-MM-DDTHH:MM" in London */
  sunrise: string;
  sunset: string;
}

function useLondonWeather() {
  const [weather, setWeather] = useState<Weather | null>(null);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const url =
          `https://api.open-meteo.com/v1/forecast?latitude=${LOCATION.latitude}&longitude=${LOCATION.longitude}` +
          '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m' +
          `&daily=sunrise,sunset&forecast_days=1&timezone=${encodeURIComponent(LOCATION.timeZone)}`;
        const res = await fetch(url);
        if (!res.ok) return;
        const d = await res.json();
        if (!alive) return;
        setWeather({
          tempC: d.current.temperature_2m,
          feelsC: d.current.apparent_temperature,
          humidity: d.current.relative_humidity_2m,
          windKph: d.current.wind_speed_10m,
          code: d.current.weather_code,
          isDay: d.current.is_day === 1,
          sunrise: d.daily.sunrise[0],
          sunset: d.daily.sunset[0],
        });
      } catch {
        /* no weather: the card still shows the place and the time */
      }
    };
    load();
    const id = setInterval(load, 10 * 60_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  return weather;
}

/** the clock, only after mount (so the server and the browser never disagree), every 10 seconds */
function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/* ---------------- the sky ---------------- */

/** the sky right now, as the site's glossy orb (behind the weather icon) and as the light behind the sun's path */
interface Sky {
  orb: string;
  panel: string;
  night: boolean;
}

const orb = (light: string, mid: string, deep: string, edge: string) =>
  `radial-gradient(circle at 34% 26%, ${light}, ${mid} 24%, ${deep} 62%, ${edge} 100%)`;

function skyFor(kind: WeatherKind, isDay: boolean, golden: boolean): Sky {
  const wet = kind === 'drizzle' || kind === 'rain' || kind === 'storm';
  const grey = kind === 'cloudy' || kind === 'fog';
  if (!isDay) {
    return {
      night: true,
      orb: orb('#dfe7ff', '#7d8fd0', '#2d3e7c', '#141f4a'),
      panel: wet || grey ? 'linear-gradient(180deg, #1f2943 0%, #34405f 70%, #46526f 100%)' : 'linear-gradient(180deg, #0f1a3d 0%, #213066 62%, #3a4b86 100%)',
    };
  }
  if (golden && !wet && !grey) {
    return { night: false, orb: orb('#fff7e6', '#ffcf8f', '#f39a5b', '#cf6537'), panel: 'linear-gradient(180deg, #ffd6b0 0%, #ffe8d1 55%, #fff6ec 100%)' };
  }
  if (wet) return { night: false, orb: orb('#eef3f8', '#9fb0c4', '#5f7390', '#3e4f69'), panel: 'linear-gradient(180deg, #b5c3d3 0%, #d6dee8 60%, #eef2f6 100%)' };
  if (grey) return { night: false, orb: orb('#f4f7fb', '#b8c6d6', '#7f93ab', '#5b6e87'), panel: 'linear-gradient(180deg, #c6d2df 0%, #e2e9f1 60%, #f5f8fb 100%)' };
  if (kind === 'snow') return { night: false, orb: orb('#ffffff', '#d7e6f7', '#9fb9d9', '#7393bd'), panel: 'linear-gradient(180deg, #d9e7f6 0%, #eef5fc 60%, #fbfdff 100%)' };
  return { night: false, orb: orb('#eaf6ff', '#7fd0f5', '#2b8fe0', '#1746b8'), panel: 'linear-gradient(180deg, #a9d8ff 0%, #d3ecff 55%, #f3f9ff 100%)' };
}

/* ---------------- the sun's and the moon's paths ---------------- */

const fmtMinutes = (m: number) => {
  const mm = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(mm / 60);
  return `${((h + 11) % 12) + 1}:${String(mm % 60).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`;
};

/**
 * The day as two domes from horizon to horizon: the sun's (taller) and the moon's, each dashed, with
 * the part already travelled drawn solid, and the sun and moon as glossy bubbles where they are now.
 * Hovering either says when it next rises or sets.
 */
function SkyArc({ sunrise, sunset, now, isDay, night }: { sunrise: number; sunset: number; now: number; isDay: boolean; night: boolean }) {
  const [hover, setHover] = useState<'sun' | 'moon' | null>(null);
  const W = 256;
  const H = 104;
  const x0 = 18;
  const x1 = W - 18;
  const xc = (x0 + x1) / 2;
  const span = x1 - x0;
  const horizon = H - 16;
  const sigma = span / 6;
  const bellY = (x: number, amp: number) => horizon - amp * Math.exp(-((x - xc) ** 2) / (2 * sigma * sigma));
  const xAt = (f: number) => x0 + f * span;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));

  const dayF = clamp(now < sunrise ? 0 : now > sunset ? 1 : (now - sunrise) / Math.max(1, sunset - sunrise));
  const nextSunrise = sunrise + 1440;
  const nightF = clamp(
    now >= sunset ? (now - sunset) / Math.max(1, nextSunrise - sunset) : now < sunrise ? (now + 1440 - sunset) / Math.max(1, nextSunrise - sunset) : 0,
  );

  const sunAmp = 66;
  const moonAmp = 46;
  const N = 48;
  const path = (amp: number, f = 1) => {
    const pts: string[] = [];
    for (let i = 0; i <= N * f; i++) {
      const x = xAt(i / N);
      pts.push(`${x.toFixed(1)},${bellY(x, amp).toFixed(1)}`);
    }
    return pts.length > 1 ? `M ${pts.join(' L ')}` : '';
  };

  const sunX = xAt(dayF);
  const sunY = bellY(sunX, sunAmp);
  const moonX = xAt(nightF);
  const moonY = bellY(moonX, moonAmp);
  const tip =
    hover === 'sun'
      ? isDay
        ? `Sun · sets ${fmtMinutes(sunset)}`
        : `Sun · rises ${fmtMinutes(sunrise)}`
      : hover === 'moon'
        ? isDay
          ? `Moon · rises ${fmtMinutes(sunset)}`
          : `Moon · sets ${fmtMinutes(sunrise)}`
        : null;
  const tipAt = hover === 'sun' ? { x: sunX, y: sunY } : { x: moonX, y: moonY };
  const tipW = tip ? Math.min(160, tip.length * 5 + 18) : 0;
  const tipX = Math.min(W - tipW / 2 - 2, Math.max(tipW / 2 + 2, tipAt.x));
  const line = night ? '#ffffff' : '#1746b8';
  const sunR = hover === 'sun' ? 11 : 9;
  const moonR = hover === 'moon' ? 9 : 7;

  return (
    <svg className="wx-arc" width="100%" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Sun rises ${fmtMinutes(sunrise)}, sets ${fmtMinutes(sunset)}`}>
      <defs>
        <radialGradient id="wxSun" cx="34%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#fffdf2" />
          <stop offset="30%" stopColor="#ffe08a" />
          <stop offset="72%" stopColor="#f7a93a" />
          <stop offset="100%" stopColor="#e07b22" />
        </radialGradient>
        <radialGradient id="wxSunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd36e" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#ffd36e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="wxMoon" cx="34%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#e3e9f5" />
          <stop offset="100%" stopColor="#aab6cf" />
        </radialGradient>
        <radialGradient id="wxMoonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <line x1={x0} y1={horizon} x2={x1} y2={horizon} stroke={line} strokeWidth="1" opacity={0.25} />
      <path d={path(moonAmp)} fill="none" stroke={line} strokeWidth="1.2" opacity={0.2} strokeDasharray="2 4" strokeLinecap="round" />
      {nightF > 0 && <path d={path(moonAmp, nightF)} fill="none" stroke={line} strokeWidth="1.6" opacity={isDay ? 0.25 : 0.7} strokeLinecap="round" />}
      <path d={path(sunAmp)} fill="none" stroke={line} strokeWidth="1.2" opacity={0.26} strokeDasharray="2 4" strokeLinecap="round" />
      {dayF > 0 && <path d={path(sunAmp, dayF)} fill="none" stroke={line} strokeWidth="1.8" opacity={isDay ? 0.75 : 0.3} strokeLinecap="round" />}

      <g className="wx-body" opacity={isDay ? 0.75 : 1}>
        <circle cx={moonX} cy={moonY} r={moonR * 2.2} fill="url(#wxMoonGlow)" opacity={night ? 0.9 : 0.4} />
        <circle cx={moonX} cy={moonY} r={moonR} fill="url(#wxMoon)" stroke="rgba(255,255,255,0.9)" strokeWidth="0.8" />
        <ellipse cx={moonX - moonR * 0.32} cy={moonY - moonR * 0.4} rx={moonR * 0.3} ry={moonR * 0.17} fill="#ffffff" opacity={0.9} />
      </g>
      <g className="wx-body" opacity={isDay ? 1 : 0.55}>
        <circle cx={sunX} cy={sunY} r={sunR * 2.4} fill="url(#wxSunGlow)" />
        <circle cx={sunX} cy={sunY} r={sunR} fill="url(#wxSun)" stroke="rgba(255,255,255,0.85)" strokeWidth="0.8" />
        <ellipse cx={sunX - sunR * 0.32} cy={sunY - sunR * 0.42} rx={sunR * 0.32} ry={sunR * 0.18} fill="#ffffff" opacity={0.85} />
      </g>

      <circle cx={moonX} cy={moonY} r={14} fill="transparent" className="wx-hit" onMouseEnter={() => setHover('moon')} onMouseLeave={() => setHover(null)} />
      <circle cx={sunX} cy={sunY} r={14} fill="transparent" className="wx-hit" onMouseEnter={() => setHover('sun')} onMouseLeave={() => setHover(null)} />

      {tip && (
        <g className="wx-tip">
          <rect x={tipX - tipW / 2} y={tipAt.y - 30} width={tipW} height={17} rx={8.5} fill="rgba(23, 31, 52, 0.9)" />
          <text x={tipX} y={tipAt.y - 18.2} textAnchor="middle" fontSize="9" fontWeight={600} fill="#ffffff">
            {tip}
          </text>
        </g>
      )}
    </svg>
  );
}

/* ---------------- the widget ---------------- */

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function WeatherWidget() {
  const weather = useLondonWeather();
  const now = useNow();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);

  const toggle = (next: boolean) => {
    const el = panel.current;
    const box = wrap.current;
    if (el && box && next) {
      // the pill's place in the line is held while the card opens out of it
      const r = el.getBoundingClientRect();
      box.style.width = `${r.width}px`;
      box.style.height = `${r.height}px`;
    }
    if (el) flip.current = Flip.getState(el, { props: 'borderRadius' });
    setOpen(next);
  };

  // pill to card and back: the panel's size and corners glide, its new contents fade up
  useLayoutEffect(() => {
    const el = panel.current;
    const state = flip.current;
    flip.current = null;
    if (!el || !state) return;
    const quick = reduced();
    const tl = Flip.from(state, {
      duration: quick ? 0 : 0.6,
      ease: 'expo.out',
      props: 'borderRadius',
      onComplete: () => {
        if (!open && wrap.current) {
          wrap.current.style.width = '';
          wrap.current.style.height = '';
        }
      },
    });
    const inner = el.querySelector('.wx-inner');
    const fade = inner ? gsap.from(inner, { autoAlpha: 0, y: 6, duration: quick ? 0 : 0.4, delay: quick ? 0 : 0.12, ease: 'power2.out' }) : null;
    return () => {
      tl.kill();
      fade?.kill();
    };
  }, [open]);

  // Escape, or a click anywhere else, closes it
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') toggle(false);
    };
    const onDown = (event: PointerEvent) => {
      if (panel.current && !panel.current.contains(event.target as Node)) toggle(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  const parts = now
    ? new Intl.DateTimeFormat('en-US', { timeZone: LOCATION.timeZone, hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(now)
    : [];
  const clock = now ? `${parts.find((p) => p.type === 'hour')?.value}:${parts.find((p) => p.type === 'minute')?.value}` : '--:--';
  const period = (parts.find((p) => p.type === 'dayPeriod')?.value ?? '').toLowerCase();
  const date = now ? new Intl.DateTimeFormat('en-GB', { timeZone: LOCATION.timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(now) : '';
  const toMin = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  };
  const nowMin = now
    ? toMin(new Intl.DateTimeFormat('en-GB', { timeZone: LOCATION.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now))
    : 12 * 60;
  const sunrise = weather ? toMin(weather.sunrise.slice(11, 16)) : 6 * 60;
  const sunset = weather ? toMin(weather.sunset.slice(11, 16)) : 18 * 60;
  const golden = weather ? Math.abs(nowMin - sunset) <= 60 || Math.abs(nowMin - sunrise) <= 60 : false;
  const [label, kind] = weather ? describeWeather(weather.code) : (['Loading…', 'cloudy'] as [string, WeatherKind]);
  const isDay = weather ? weather.isDay : true;
  const sky = skyFor(kind, isDay, golden);
  const temp = weather ? `${Math.round(weather.tempC)}°C` : '';

  return (
    <div ref={wrap} className="wx">
      <div ref={panel} className={`wx-panel${open ? ' is-open' : ''}`}>
        {open ? (
          <div className="wx-inner wx-card" role="group" aria-label={`Right now in ${LOCATION.city}`}>
            <div className="wx-head">
              <span className="wx-place">
                <span className="wx-live" aria-hidden="true" />
                {LOCATION.city}, {LOCATION.country}
              </span>
              <button type="button" className="wx-close" onClick={() => toggle(false)} aria-label="Close the weather card" aria-expanded="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 15l6-6 6 6" />
                </svg>
              </button>
            </div>

            <div className={`wx-sky${sky.night ? ' is-night' : ''}`} style={{ background: sky.panel }}>
              <SkyArc sunrise={sunrise} sunset={sunset} now={nowMin} isDay={isDay} night={sky.night} />
              <div className="wx-sun-times">
                <span>Sunrise {weather ? fmtMinutes(sunrise) : '–'}</span>
                <span>Sunset {weather ? fmtMinutes(sunset) : '–'}</span>
              </div>
            </div>

            <div className="wx-main">
              <div>
                <p className="wx-clock">
                  <span>{clock}</span>
                  <span className="wx-period">{period}</span>
                </p>
                <p className="wx-date">{date}</p>
              </div>
              <div className="wx-now">
                <span className="wx-orb" style={{ background: sky.orb }}>
                  <WeatherIcon kind={kind} isDay={isDay} size={22} />
                </span>
                <span className="wx-now-label">{label}</span>
              </div>
            </div>

            <dl className="wx-stats">
              <div>
                <dt>Temperature</dt>
                <dd>{weather ? temp : '–'}</dd>
              </div>
              <div>
                <dt>Feels like</dt>
                <dd>{weather ? `${Math.round(weather.feelsC)}°C` : '–'}</dd>
              </div>
              <div>
                <dt>Humidity</dt>
                <dd>{weather ? `${weather.humidity}%` : '–'}</dd>
              </div>
              <div>
                <dt>Wind</dt>
                <dd>{weather ? `${Math.round(weather.windKph)} km/h` : '–'}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <button
            type="button"
            className="wx-inner wx-pill"
            onClick={() => toggle(true)}
            aria-expanded="false"
            aria-label={`${LOCATION.city}: ${clock} ${period}${temp ? `, ${temp}` : ''}. Open for the weather`}
          >
            <span className="wx-orb" style={{ background: sky.orb }}>
              <WeatherIcon kind={kind} isDay={isDay} size={18} />
            </span>
            <span className="wx-pill-text">
              <span className="wx-pill-place">
                {LOCATION.city}
                <span className="wx-live" aria-hidden="true" />
              </span>
              <span className="wx-pill-time">
                {clock} {period}
                {temp ? ` · ${temp}` : ''}
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
