import type { LucideIcon } from 'lucide-react';
import { ChartPie, CreditCard, Home, ReceiptText, Repeat, Settings, Wallet } from 'lucide-react';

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
  { label: 'Debts', href: '/debts', icon: CreditCard, ready: true },
];

export const MORE_NAV_ITEMS: NavItem[] = [
  { label: 'Budgets', href: '/budgets', icon: Wallet, ready: true },
  { label: 'Subscriptions', href: '/subscriptions', icon: Repeat, ready: true },
  { label: 'Settings', href: '/settings', icon: Settings, ready: true },
];
