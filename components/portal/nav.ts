import {
  Briefcase,
  FileText,
  FolderPlus,
  LayoutDashboard,
  Settings2,
  Share2,
  Sparkles,
  TrendingUp,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  href: string
  labelKey: string
  icon: LucideIcon
  pro?: boolean
}

export type NavSection = {
  titleKey: string
  items: NavItem[]
}

export const NAV_SECTIONS: NavSection[] = [
  {
    titleKey: 'nav.section.dashboard',
    items: [
      { href: '/', labelKey: 'nav.overview', icon: LayoutDashboard },
      { href: '/leads', labelKey: 'nav.leads', icon: UsersRound },
      { href: '/company-hub', labelKey: 'nav.companyHub', icon: Briefcase },
      { href: '/content', labelKey: 'nav.content', icon: FileText },
    ],
  },
  {
    titleKey: 'nav.section.growth',
    items: [
      { href: '/ai-radar', labelKey: 'nav.aiRadar', icon: Sparkles, pro: true },
      { href: '/seo-growth', labelKey: 'nav.seoGrowth', icon: TrendingUp, pro: true },
      { href: '/social-hub', labelKey: 'nav.socialHub', icon: Share2, pro: true },
      { href: '/requests', labelKey: 'nav.requests', icon: FolderPlus, pro: true },
    ],
  },
]

export const ADMIN_NAV_ITEM: NavItem = {
  href: '/admin',
  labelKey: 'nav.admin',
  icon: Settings2,
}

export function isNavActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}
