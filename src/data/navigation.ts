export interface NavItem {
  path: string
  label: string
}

export const navItems: NavItem[] = [
  { path: '/', label: 'Home' },
  { path: '/places', label: 'Places' },
  { path: '/food', label: 'Food' },
  { path: '/history', label: 'History' },
  { path: '/heritage', label: 'Heritage' },
  { path: '/about', label: 'About' },
]
