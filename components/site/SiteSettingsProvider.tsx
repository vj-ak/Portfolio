'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { SiteSettings } from '@/lib/settings-types';

const SiteSettingsContext = createContext<SiteSettings | null>(null);

export function SiteSettingsProvider({
  value,
  children,
}: {
  value: SiteSettings;
  children: ReactNode;
}) {
  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings(): SiteSettings {
  const value = useContext(SiteSettingsContext);
  if (!value) throw new Error('useSiteSettings must be used within SiteSettingsProvider');
  return value;
}
