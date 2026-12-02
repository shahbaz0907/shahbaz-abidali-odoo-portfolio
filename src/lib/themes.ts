export type ThemeId = 'navy' | 'emerald' | 'indigo' | 'teal' | 'charcoal';

export interface ThemePreset {
  id: ThemeId;
  name: string;
  headerBg: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  pageBg: string;
  orbColor: string;
}

export const THEME_PRESETS: Record<ThemeId, ThemePreset> = {
  navy: {
    id: 'navy',
    name: 'Executive Navy & Blue (Default)',
    headerBg: '#0B1528',
    accent: '#2563EB',
    accentHover: '#1D4ED8',
    accentSoft: '#60A5FA',
    pageBg: '#F8FAFC',
    orbColor: 'rgba(37, 99, 235, 0.11)',
  },
  emerald: {
    id: 'emerald',
    name: 'Odoo Emerald & Slate',
    headerBg: '#06281E',
    accent: '#059669',
    accentHover: '#047857',
    accentSoft: '#34D399',
    pageBg: '#F6FBF9',
    orbColor: 'rgba(5, 150, 105, 0.11)',
  },
  indigo: {
    id: 'indigo',
    name: 'Deep Indigo & Violet',
    headerBg: '#141038',
    accent: '#4F46E5',
    accentHover: '#4338CA',
    accentSoft: '#818CF8',
    pageBg: '#F8F8FD',
    orbColor: 'rgba(79, 70, 229, 0.11)',
  },
  teal: {
    id: 'teal',
    name: 'Midnight Teal & Cyan',
    headerBg: '#08242C',
    accent: '#0284C7',
    accentHover: '#0369A1',
    accentSoft: '#22D3EE',
    pageBg: '#F5FAFC',
    orbColor: 'rgba(2, 132, 199, 0.11)',
  },
  charcoal: {
    id: 'charcoal',
    name: 'Charcoal & Executive Gold',
    headerBg: '#111827',
    accent: '#D97706',
    accentHover: '#B45309',
    accentSoft: '#FBBF24',
    pageBg: '#F9FAFB',
    orbColor: 'rgba(217, 119, 6, 0.10)',
  },
};

export function getThemePreset(id?: string): ThemePreset {
  if (id && id in THEME_PRESETS) {
    return THEME_PRESETS[id as ThemeId];
  }
  return THEME_PRESETS.navy;
}
