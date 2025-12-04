import type { NavMenu, NavMenuItems } from '~/types/nav'

export const navMenu: NavMenu[] = [
  {
    heading: 'Principal',
    items: [
      {
        title: 'Tableau de bord',
        icon: 'i-lucide-layout-dashboard',
        link: '/',
      },
      {
        title: 'Mes espaces',
        icon: 'i-lucide-folders',
        link: '/workspaces',
      },
    ],
  },
  {
    heading: 'Suivi',
    items: [
      {
        title: 'Progression',
        icon: 'i-lucide-trending-up',
        link: '/analytics/progression',
      },
      {
        title: 'Lacunes à traiter',
        icon: 'i-lucide-alert-triangle',
        link: '/analytics/weaknesses',
      },
    ],
  },
  {
    heading: 'Actions',
    items: [
      {
        title: 'Leçons',
        icon: 'i-lucide-book-open',
        link: '/lessons',
      },
      {
        title: 'Ajouter un élève',
        icon: 'i-lucide-user-plus',
        link: '/invite',
      },
    ],
  },
]

export const navMenuBottom: NavMenuItems = [
  {
    title: 'Paramètres',
    icon: 'i-lucide-settings',
    link: '/settings/profile',
  },
  {
    title: 'Aide',
    icon: 'i-lucide-circle-help',
    link: '/help',
  },
]
