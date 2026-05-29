import type { FC } from 'react';
import { useBreakpoint } from './useBreakpoint';
import { BottomNav } from './BottomNav';
import { SidebarNav } from './SidebarNav';

export const ResponsiveNav: FC = () => {
  const { isMobile } = useBreakpoint();

  if (isMobile) {
    return <BottomNav />;
  }

  return <SidebarNav />;
};
