import { create } from "zustand"

export type OrgViewMode = "CHART" | "DIRECTORY"

interface OrgStoreState {
  viewMode: OrgViewMode
  selectedUnitId: string | null
  historicalDate: Date | null
  setViewMode: (viewMode: OrgViewMode) => void
  setSelectedUnitId: (selectedUnitId: string | null) => void
  setHistoricalDate: (historicalDate: Date | null) => void
}

export const useOrgStore = create<OrgStoreState>((set) => ({
  viewMode: "CHART",
  selectedUnitId: null,
  historicalDate: null,
  setViewMode: (viewMode) => set({ viewMode }),
  setSelectedUnitId: (selectedUnitId) => set({ selectedUnitId }),
  setHistoricalDate: (historicalDate) => set({ historicalDate }),
}))
