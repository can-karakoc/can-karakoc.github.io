import { getImageProps } from 'next/image';
import { MEDIA } from './media';

/**
 * next/image's width and height for an image in public/ (lib/media.ts; for one not listed yet, a
 * 16:10 guess the browser corrects once the image arrives). With them next/image keeps the image's
 * room before it loads and offers it at a range of widths, so each screen downloads only the size it
 * shows: on Vercel, as AVIF or WebP, made once and cached at the edge.
 */
export const sizeOf = (src: string) => {
  const [width, height] = MEDIA[src] ?? [1600, 1000];
  return { width, height };
};

/**
 * The address of an image in public/ made for a box about `width` pixels wide (sharp on high-density
 * screens too), for components that take an image's address rather than an image, like the tilted
 * card and the accordion gallery.
 */
export const resized = (src: string, width: number) => {
  const size = sizeOf(src);
  return getImageProps({ src, alt: '', width, height: Math.round((width * size.height) / size.width) }).props.src;
};
