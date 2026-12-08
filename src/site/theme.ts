import { createContext, useContext } from 'react';

export type Theme = 'light' | 'dark';

export const ThemeContext = createContext<Theme>('light');

/** The interior's current ground, for drawings that colour themselves (signal marks). */
export function useSiteTheme(): Theme {
  return useContext(ThemeContext);
}
