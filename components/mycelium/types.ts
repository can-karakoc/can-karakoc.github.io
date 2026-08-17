export type MyceliumProps = {
  variant?: 'svg' | 'ascii' | 'hybrid';
  growth?: 'edge-to-center' | 'left' | 'right';
  density?: 'low' | 'medium' | 'high';
  speed?: 'slow' | 'medium' | 'fast';
  color?: string;
  opacity?: number;
  className?: string;
  triggerOnScroll?: boolean;
};

export type BranchData = {
  id: string;
  d: string;
  side: 'left' | 'right';
  depth: number;
  strokeWidth: number;
  strokeOpacity: number;
  delay: number;
  duration: number;
};

export type ASCIIChar = {
  id: string;
  value: string;
  x: number;
  y: number;
  opacity: number;
  distanceAlongPath: number;
};
