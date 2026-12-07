// Vanta ships no types. Each dist file is a UMD bundle whose default export makes an effect.
declare module 'vanta/dist/*' {
  const effect: (options: Record<string, unknown>) => {
    destroy: () => void;
    resize: () => void;
    setOptions: (options: Record<string, unknown>) => void;
    renderer?: { dispose?: () => void; forceContextLoss?: () => void } | null;
  };
  export default effect;
}
