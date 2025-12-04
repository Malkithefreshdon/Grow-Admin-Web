import type { NavMenu, NavMenuItems } from '~/types/nav'

export const navMenu: NavMenu[] = [
  {
    heading: 'Général',
    items: [
      {
        title: 'Tableau de bord',
        icon: 'i-lucide-layout-dashboard',
        link: '/',
      },
      {
        title: 'Workspaces',
        icon: 'i-lucide-folders',
        link: '/workspaces',
      },
    ],
  },
  {
    heading: 'Analytique',
    items: [
      {
        title: 'Vue d\'ensemble',
        icon: 'i-lucide-bar-chart-3',
        children: [
          {
            title: 'Progression',
            icon: 'i-lucide-trending-up',
            link: '/analytics/progression',
          },
          {
            title: 'Compétences',
            icon: 'i-lucide-git-branch',
            link: '/analytics/competencies',
          },
          {
            title: 'Faiblesses',
            icon: 'i-lucide-alert-triangle',
            link: '/analytics/weaknesses',
          },
        ],
      },
    ],
  },
  {
    heading: 'Intervention',
    items: [
      {
        title: 'Leçons',
        icon: 'i-lucide-book-open',
        link: '/lessons',
      },
      {
        title: 'Contenu PDF',
        icon: 'i-lucide-file-up',
        link: '/content/upload',
        new: true,
      },
      {
        title: 'Inviter un élève',
        icon: 'i-lucide-user-plus',
        link: '/invite',
      },
    ],
  },
  {
    heading: 'Paramètres',
    items: [
      {
        title: 'Paramètres',
        icon: 'i-lucide-settings',
        children: [
          {
            title: 'Profil',
            icon: 'i-lucide-user',
            link: '/settings/profile',
          },
          {
            title: 'Notifications',
            icon: 'i-lucide-bell',
            link: '/settings/notifications',
          },
          {
            title: 'Apparence',
            icon: 'i-lucide-palette',
            link: '/settings/appearance',
          },
        ],
      },
    ],
  },
]

export const navMenuBottom: NavMenuItems = [
  {
    title: 'Aide & Support',
    icon: 'i-lucide-circle-help',
    link: '/help',
  },
  {
    title: 'Feedback',
    icon: 'i-lucide-send',
    link: '/feedback',
  },
]
