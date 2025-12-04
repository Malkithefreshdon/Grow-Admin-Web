/**
 * API Configuration
 * Toggle between mock and real backend easily
 */

export const apiConfig = {
    // Set to true to use mock data, false to use real backend
    useMockData: true,

    // Backend API base URL (used when useMockData is false)
    baseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1',

    // Keycloak configuration
    auth: {
        realm: process.env.NUXT_PUBLIC_KEYCLOAK_REALM || 'grow-learning',
        clientId: process.env.NUXT_PUBLIC_KEYCLOAK_CLIENT_ID || 'dashboard-client',
        url: process.env.NUXT_PUBLIC_KEYCLOAK_URL || 'http://localhost:8080',
    },

    // Request timeout in milliseconds
    timeout: 10000,

    // Simulated delay for mock requests (ms)
    mockDelay: 300,
}

/**
 * API Endpoints mapping
 * Centralized endpoint configuration for easy backend integration
 */
export const apiEndpoints = {
    auth: {
        login: '/auth/login',
        logout: '/auth/logout',
        refresh: '/auth/refresh',
        me: '/auth/me',
    },
    workspaces: {
        list: '/workspaces',
        get: (id: string) => `/workspaces/${id}`,
        create: '/workspaces',
        update: (id: string) => `/workspaces/${id}`,
        delete: (id: string) => `/workspaces/${id}`,
        students: (id: string) => `/workspaces/${id}/students`,
    },
    analytics: {
        dashboard: '/analytics/dashboard',
        competencyTree: '/analytics/competency-tree',
        weaknesses: '/analytics/weaknesses',
        progression: '/analytics/progression',
    },
    lessons: {
        list: '/lessons',
        get: (id: string) => `/lessons/${id}`,
        assign: '/lessons/assign',
        assignments: '/lessons/assignments',
    },
    invitations: {
        create: '/invitations',
        list: '/invitations',
        accept: (id: string) => `/invitations/${id}/accept`,
        revoke: (id: string) => `/invitations/${id}`,
    },
    content: {
        upload: '/content/upload',
        list: '/content',
        get: (id: string) => `/content/${id}`,
    },
}
