import type { Icon } from '@phosphor-icons/react';

export interface NavItem {
  key: string;
  href: string;
  icon: Icon;
  /** Match only this exact route instead of the route and its children. */
  exact: boolean;
}

/** Whether the pathname (with or without a locale prefix) belongs to the nav item. */
export function isNavItemActive(item: NavItem, pathname: string): boolean {
  return item.exact ? pathname.endsWith(item.href) : pathname.includes(item.href);
}

export function findActiveNavItem(items: readonly NavItem[], pathname: string): NavItem | undefined {
  return items.find((item) => isNavItemActive(item, pathname));
}
