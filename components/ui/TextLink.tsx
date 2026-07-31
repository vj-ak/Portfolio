import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type TextLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
};

const underline =
  'bg-gradient-to-r from-accent to-accent bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 ease-out hover:bg-[length:100%_1px] focus-visible:bg-[length:100%_1px]';

export function TextLink({ href, children, className, external }: TextLinkProps) {
  const cls = cn('pb-0.5', underline, className);
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
