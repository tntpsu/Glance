// Contextual menu (tap-and-hold on the glasses). One page-level menu for
// all three views; each entry is a one-shot verb and main.ts decides what
// it means in the current view. No exit item: the root double-tap stays
// the only way out, as store submission requires.

export interface MenuSpec {
  id: number
  label: string
}

export const MENU_NEXT = 1
export const MENU_PREV = 2
export const MENU_REFRESH = 3
export const MENU_SOURCES = 4

export const GLANCE_MENU: readonly MenuSpec[] = [
  { id: MENU_NEXT, label: 'Next article' },
  { id: MENU_PREV, label: 'Previous article' },
  { id: MENU_REFRESH, label: 'Refresh' },
  { id: MENU_SOURCES, label: 'Back to sources' },
]
