import { create } from 'zustand';

export type ViewMode = 'isometric' | 'top' | 'side' | 'walkthrough';
export type LabelMode = 'tag' | 'short' | 'full' | 'none';

interface RefineryState {
  selectedUnitId: number | null;
  hoveredUnitId: number | null;
  dayMode: boolean;
  viewMode: ViewMode;
  flowAnimation: boolean;
  explodedView: boolean;
  spacingScale: number;
  labelMode: LabelMode;
  setSelectedUnitId: (id: number | null) => void;
  setHoveredUnitId: (id: number | null) => void;
  setDayMode: (day: boolean) => void;
  setViewMode: (mode: ViewMode) => void;
  setFlowAnimation: (anim: boolean) => void;
  setExplodedView: (exploded: boolean) => void;
  setSpacingScale: (scale: number) => void;
  setLabelMode: (mode: LabelMode) => void;
}

export const useRefineryStore = create<RefineryState>((set) => ({
  selectedUnitId: null,
  hoveredUnitId: null,
  dayMode: true,
  viewMode: 'isometric',
  flowAnimation: true,
  explodedView: false,
  spacingScale: 1.5,
  labelMode: 'short',
  setSelectedUnitId: (id) => set({ selectedUnitId: id }),
  setHoveredUnitId: (id) => set({ hoveredUnitId: id }),
  setDayMode: (day) => set({ dayMode: day }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setFlowAnimation: (anim) => set({ flowAnimation: anim }),
  setExplodedView: (exploded) => set({ explodedView: exploded }),
  setSpacingScale: (scale) => set({ spacingScale: scale }),
  setLabelMode: (mode) => set({ labelMode: mode }),
}));
