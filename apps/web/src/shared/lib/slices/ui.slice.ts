import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

type Density = 'regular' | 'compact' | 'dense'
type Theme   = 'light' | 'dark'

interface UIState {
  theme:          Theme
  density:        Density
  sidebarOpen:    boolean
  selectedServiceIds: string[]
}

const initialState: UIState = {
  theme:              'light',
  density:            'regular',
  sidebarOpen:        true,
  selectedServiceIds: [],
}

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<Theme>) {
      state.theme = action.payload
    },
    setDensity(state, action: PayloadAction<Density>) {
      state.density = action.payload
    },
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload
    },
    setSelectedServiceIds(state, action: PayloadAction<string[]>) {
      state.selectedServiceIds = action.payload
    },
    toggleServiceSelection(state, action: PayloadAction<string>) {
      const id  = action.payload
      const idx = state.selectedServiceIds.indexOf(id)
      if (idx === -1) {
        state.selectedServiceIds.push(id)
      } else {
        state.selectedServiceIds.splice(idx, 1)
      }
    },
    clearServiceSelection(state) {
      state.selectedServiceIds = []
    },
  },
})

export const {
  setTheme,
  setDensity,
  toggleSidebar,
  setSidebarOpen,
  setSelectedServiceIds,
  toggleServiceSelection,
  clearServiceSelection,
} = uiSlice.actions

export const uiReducer = uiSlice.reducer
