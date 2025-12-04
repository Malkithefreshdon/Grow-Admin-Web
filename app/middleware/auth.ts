/**
 * Authentication Middleware
 * Protects routes that require authentication
 */

export default defineNuxtRouteMiddleware((to) => {
    // Skip auth check for public routes
    const publicRoutes = ['/login', '/forgot-password', '/reset-password']

    if (publicRoutes.some(route => to.path.startsWith(route))) {
        return
    }

    // Check if user is authenticated (client-side only)
    if (import.meta.client) {
        const { isAuthenticated } = useAuth()

        if (!isAuthenticated.value) {
            // Store intended destination for redirect after login
            const redirectPath = to.fullPath !== '/' ? to.fullPath : undefined

            return navigateTo({
                path: '/login',
                query: redirectPath ? { redirect: redirectPath } : undefined,
            })
        }
    }
})
