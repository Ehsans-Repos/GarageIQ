'use client';

import { useTheme } from './ThemeProvider';

const CYCLE: Record<string, 'dark' | 'system' | 'light'> = {
  light: 'dark',
  dark: 'system',
  system: 'light',
};

const ICONS: Record<string, string> = {
  light: 'light_mode',
  dark: 'dark_mode',
  system: 'auto_awesome',
};

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(CYCLE[theme])}
      className="p-2 hover:bg-surface-container-low transition-colors rounded-full active:scale-95 duration-200"
      title={`Theme: ${theme}`}
    >
      <span className="material-symbols-outlined text-primary text-[22px]">
        {ICONS[theme]}
      </span>
    </button>
  );
}
