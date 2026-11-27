export type NavItem = {
  label: string;
  href: string;
  /** false until the route exists, so the nav never links to a 404. */
  ready: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", ready: true },
  { label: "Activity", href: "/activity", ready: true },
  { label: "Insights", href: "/insights", ready: false },
  { label: "Settings", href: "/settings", ready: true },
];
