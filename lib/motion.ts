/**
 * How things move, in one place. The site's components spread these presets into the React Bits
 * components, so a change here changes it everywhere (and /system shows each one live).
 *
 * The rules they follow:
 *   - one moving background at a time, slow enough to read over;
 *   - text arrives once (the greeting on load, titles and the about paragraph as you scroll) and then
 *     stays put;
 *   - things that react to the pointer react a little (cards tilt 7 degrees, the gradient stirs);
 *   - with reduced motion everything is simply there: Lenis stops smoothing, the bits skip their
 *     animation, and the fog becomes the still gradient beneath it.
 */
export const motion = {
  /** "Hello, I'm Can": letter by letter, rising out of a mask, once, on load */
  greeting: { splitType: 'chars', effect: 'rise', mask: true, trigger: 'load', delay: 32, duration: 1.1 },

  /** section titles: letters float up into place as the title scrolls in */
  title: { effect: 'float', splitBy: 'chars', distance: 56, stretch: 1.25, ease: 'power3.out', animationDuration: 1, stagger: 0.025 },

  /** the about paragraph: word by word out of a blur, done by the time it is all on screen */
  reveal: { baseOpacity: 0.14, enableBlur: true, blurStrength: 5, baseRotation: 0, wordAnimationEnd: 'bottom 85%' },

  /** project cards: a small tilt toward the cursor and a faint glare */
  card: { scaleOnHover: 1.03, rotateAmplitude: 7, glare: 0.12, shadow: 0.35, radius: 14 },

  /**
   * A project's main picture, in its opening: it turns to face the cursor wherever it is on the screen,
   * up to `turn` degrees left or right and `nod` up or down (at a cursor half a screen away), drifting
   * `drift` px toward it and catching up in about `follow` seconds. With no cursor on the page it rests
   * at `rest` ([x, y] degrees): leaning back a little and toward the words, as project.css draws it.
   */
  cover: { turn: 15, nod: 9, drift: 10, follow: 0.9, rest: [4, -9] },

  /** the tools, drifting past */
  loop: { speed: 36, gap: 56, logoHeight: 34 },

  /** the clock's digits roll over */
  digits: { fontSize: 14, duration: 0.6, intro: false, motionBlur: false },

  /** the living gradient behind the page */
  gradient: { angle: 62, speed: 0.45, flow: 0.7, silk: 0.25, softness: 1, grainAmount: 0.07, grainSize: 1.3, stir: 0.55 },

  /** the aurora behind the greeting: pastel glows drifting slowly, stirred by the cursor, almost no grain */
  aurora: { angle: 38, speed: 0.32, flow: 1.1, silk: 0.18, softness: 1, grainAmount: 0.015, grainSize: 1.1, stir: 0.7 },

  /** on a phone the aurora's colours are spread evenly as soft patches, instead of the wide screen's
      sweep (which a tall screen turns into stacked bands) */
  auroraPhone: { type: 'mesh', scale: 0.8 },

  /** the deep blue behind the contact card */
  deep: { angle: 120, speed: 0.4, flow: 0.9, silk: 0.35, softness: 1, grainAmount: 0.03, grainSize: 1.2, stir: 0.55 },

  /** the hero's last word swaps every 3.2 seconds, as on the current site */
  rotate: { every: 3200 },

  /** the film grain over everything */
  grain: { opacity: 0.03, fps: 12 },

  /** when a section's palette takes over: from its top entering the screen to its top at 35% */
  chapter: { start: 'top bottom', end: 'top 35%' },

  /** the fog behind the greeting: how fast it drifts, and how it leaves as you scroll */
  fog: { speed: 0.6, zoom: 0.7, blurFactor: 0.72, leave: { opacity: 0, yPercent: 18, scale: 1.04 } },

  /**
   * Liquid glass (React Bits' GlassSurface): how far the rim bends what is behind it (`distortion`,
   * with the red, green and blue channels pulled apart by `split` for a faint prism at the edges), how
   * wide that rim is, and how frosted the middle is. Text sitting on glass gets more `frost`.
   */
  glass: { distortion: -140, split: [0, 8, 16], rim: 0.07, brightness: 52, opacity: 0.93, blur: 11, displace: 0.4, saturation: 1.5 },

  /** the loupe over a project's screenshot: its size (px) and how much it magnifies */
  loupe: { size: 150, zoom: 2.1 },

  /**
   * Soap bubbles: per frame, how hard they float up, how much speed they keep, how they wander, how
   * the cursor pulls them (within `reach` px) and blows them about (within `wind` px), how scrolling
   * pushes them (Lenis' velocity, capped at `scrollCap` px a frame), and their top speed. A popped
   * bubble comes back after `respawn` seconds.
   */
  soap: { buoyancy: 0.012, keep: 0.968, wander: 0.008, pull: 0.05, reach: 340, blow: 0.07, wind: 190, scroll: 0.03, scrollCap: 24, maxSpeed: 18, respawn: [0.8, 2.2] },

  /**
   * The greeting's letters under the cursor, in a bell curve (a normal distribution): how much taller
   * the nearest one grows (1.25 = to 2.25 times its height), how wide the bell is (a share of the type
   * size; about seven letters move), and the spring that carries each letter (stiffness, damping).
   */
  stretch: { stretch: 1.25, reach: 0.95, stiffness: 210, damping: 16 },

  /**
   * The glass helix: how fast it turns by itself (radians a second), how much a drag turns it (radians
   * a px), how much of a flick's spin is left each frame, how far it leans toward the cursor (degrees),
   * and how long a popped bead takes to grow back (seconds).
   */
  helix: { spin: 0.34, drag: 0.011, keep: 0.94, lean: 16, regrow: 1.3 },
} as const;
