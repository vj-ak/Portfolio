import { buttonRed } from '@/components/ui/pill';
import { buttonClass, inputClass as studioInputClass, labelText } from '@/components/studio/ui';

// Older names used by the portfolio forms. They resolve to the Studio kit (components/studio/ui.tsx)
// so every screen shares one field, label and icon-button vocabulary.
export const inputClass = studioInputClass;
export const labelClass = labelText;
export const btnPrimary = `inline-flex items-center gap-2 rounded-md px-4 py-2 text-caption font-mono uppercase tracking-wider transition-colors disabled:opacity-60 ${buttonRed}`;
export const iconBtn = buttonClass('secondary', 'icon-sm');
export const iconBtnDanger = buttonClass('danger', 'icon-sm');
