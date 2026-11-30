import type { LucideIcon } from 'lucide-react';
import { Home, ReceiptText, ChartPie, Repeat, Settings, CreditCard } from 'lucide-react';

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  ready: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/', icon: Home, ready: true },
  { label: 'Activity', href: '/activity', icon: ReceiptText, ready: true },
  { label: 'Insights', href: '/insights', icon: ChartPie, ready: true },
  { label: 'Subs', href: '/subscriptions', icon: Repeat, ready: true },
  { label: 'Debts', href: '/debts', icon: CreditCard, ready: true },
  { label: 'Settings', href: '/settings', icon: Settings, ready: true },
];
