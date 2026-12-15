'use client';

import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes';
import { usePathname } from 'next/navigation';
import { useEffect, type ComponentProps } from 'react';

/**
 * Keeps the browser's address-bar colour on the page colour of the theme in use. The viewport
 * metadata only knows the device setting, so choosing the other theme would leave a mismatched bar.
 */
function ThemeColorSync() {
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    if (!resolvedTheme) return;
    // A frame later, once next-themes has applied the class, the token holds the theme in use.
    const frame = requestAnimationFrame(() => {
      const color = getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim();
      if (!color) return;
      document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
        meta.setAttribute('content', color);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme, pathname]);

  return null;
}

export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
      {...props}
    >
      <ThemeColorSync />
      {children}
    </NextThemesProvider>
  );
}
