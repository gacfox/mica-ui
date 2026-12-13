import { createContext, useCallback, useContext, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export interface OverlayStackValue {
  allocate: () => number;
}

const globalStack: OverlayStackValue = {
  allocate: (() => {
    let current = 1000;
    return () => ++current;
  })(),
};

const OverlayStackContext = createContext<OverlayStackValue>(globalStack);

export function OverlayProvider({
  children,
  baseZIndex = 1000,
}: {
  children: ReactNode;
  baseZIndex?: number;
}) {
  const current = useRef(baseZIndex);
  const allocate = useCallback(() => ++current.current, []);
  return (
    <OverlayStackContext.Provider value={{ allocate }}>{children}</OverlayStackContext.Provider>
  );
}

export function useOverlayZIndex(): [number, () => void] {
  const { allocate } = useContext(OverlayStackContext);
  const [zIndex, setZIndex] = useState(allocate);
  const bringToFront = useCallback(() => setZIndex(allocate()), [allocate]);
  return [zIndex, bringToFront];
}
