/**
 * London's weather as an icon, from the current site's location card: WMO weather codes (what
 * Open-Meteo returns) sorted into a few kinds, each with a small inline icon in the text colour.
 */

export type WeatherKind = 'clear' | 'partly' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

const WMO: Record<number, [string, WeatherKind]> = {
  0: ['Clear sky', 'clear'],
  1: ['Mainly clear', 'clear'],
  2: ['Partly cloudy', 'partly'],
  3: ['Overcast', 'cloudy'],
  45: ['Fog', 'fog'],
  48: ['Rime fog', 'fog'],
  51: ['Light drizzle', 'drizzle'],
  53: ['Drizzle', 'drizzle'],
  55: ['Heavy drizzle', 'drizzle'],
  56: ['Freezing drizzle', 'drizzle'],
  57: ['Freezing drizzle', 'drizzle'],
  61: ['Light rain', 'rain'],
  63: ['Rain', 'rain'],
  65: ['Heavy rain', 'rain'],
  66: ['Freezing rain', 'rain'],
  67: ['Freezing rain', 'rain'],
  71: ['Light snow', 'snow'],
  73: ['Snow', 'snow'],
  75: ['Heavy snow', 'snow'],
  77: ['Snow grains', 'snow'],
  80: ['Light showers', 'rain'],
  81: ['Showers', 'rain'],
  82: ['Violent showers', 'rain'],
  85: ['Snow showers', 'snow'],
  86: ['Snow showers', 'snow'],
  95: ['Thunderstorm', 'storm'],
  96: ['Thunderstorm', 'storm'],
  99: ['Thunderstorm', 'storm'],
};

/** a label and a kind for a weather code (cloudy when unknown) */
export function describeWeather(code: number | null | undefined): [string, WeatherKind] {
  return code != null && WMO[code] ? WMO[code] : ['Cloudy', 'cloudy'];
}

export function WeatherIcon({ kind, isDay, size = 22 }: { kind: WeatherKind; isDay: boolean; size?: number }) {
  const fill = { fill: 'currentColor' } as const;
  const line = { stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, fill: 'none' };
  const cloud = <path d="M7 18h9.2a3.6 3.6 0 0 0 .5-7.16A5.2 5.2 0 0 0 6.9 11.7 3.2 3.2 0 0 0 7 18z" {...fill} opacity={0.92} />;

  let inner: React.ReactNode;
  if (kind === 'clear' && isDay) {
    inner = (
      <>
        <circle cx="12" cy="12" r="4.2" {...fill} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
          <line key={d} x1="12" y1="3.2" x2="12" y2="5.6" {...line} transform={`rotate(${d} 12 12)`} />
        ))}
      </>
    );
  } else if (kind === 'clear') {
    inner = <path d="M16.5 13.2A5.6 5.6 0 1 1 10.8 6a4.4 4.4 0 0 0 5.7 7.2z" {...fill} />;
  } else if (kind === 'partly') {
    inner = (
      <>
        {isDay ? (
          <>
            <circle cx="8.5" cy="8" r="3" {...fill} opacity={0.95} />
            {[0, 60, 120, 180, 240, 300].map((d) => (
              <line key={d} x1="8.5" y1="2.6" x2="8.5" y2="4" {...line} transform={`rotate(${d} 8.5 8)`} />
            ))}
          </>
        ) : (
          <path d="M11.5 8.4A3.6 3.6 0 1 1 7.8 4.9a2.9 2.9 0 0 0 3.7 3.5z" {...fill} />
        )}
        <path d="M8 19h8.2a3.2 3.2 0 0 0 .3-6.37A4.6 4.6 0 0 0 7.7 13 2.9 2.9 0 0 0 8 19z" {...fill} opacity={0.92} />
      </>
    );
  } else if (kind === 'rain' || kind === 'drizzle') {
    inner = (
      <>
        {cloud}
        <line x1="9" y1="19.5" x2="8" y2="22" {...line} />
        <line x1="13" y1="19.5" x2="12" y2="22" {...line} />
        <line x1="17" y1="19.5" x2="16" y2="22" {...line} />
      </>
    );
  } else if (kind === 'snow') {
    inner = (
      <>
        {cloud}
        <circle cx="9" cy="21" r="1" {...fill} />
        <circle cx="13" cy="21" r="1" {...fill} />
        <circle cx="17" cy="21" r="1" {...fill} />
      </>
    );
  } else if (kind === 'storm') {
    inner = (
      <>
        {cloud}
        <path d="M13 18l-3 3.5h2.4L11 24l4-4h-2.3L14 18z" {...fill} />
      </>
    );
  } else if (kind === 'fog') {
    inner = (
      <>
        {cloud}
        <line x1="6" y1="21" x2="15" y2="21" {...line} />
        <line x1="9" y1="23" x2="18" y2="23" {...line} />
      </>
    );
  } else {
    inner = cloud;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {inner}
    </svg>
  );
}
