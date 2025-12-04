/**
 * Authentication Composable
 * Manages user authentication state with security best practices
 */

import type { User, LoginCredentials, AuthState } from '~/types/grow'

// Secure storage keys
const AUTH_STORAGE_KEY = 'grow_auth_state'
const TOKEN_EXPIRY_BUFFER = 60000 // 1 minute buffer before expiry

export const useAuth = () => {
    // State
    const user = useState<User | null>('auth_user', () => null)
    const token = useState<string | null>('auth_token', () => null)
    const refreshToken = useState<string | null>('auth_refresh_token', () => null)
    const expiresAt = useState<number | null>('auth_expires_at', () => null)
    const loading = useState<boolean>('auth_loading', () => false)
    const error = useState<string | null>('auth_error', () => null)

    // Computed
    const isAuthenticated = computed(() => {
        if (!token.value || !expiresAt.value) return false
        // Check if token is still valid (with buffer)
        return Date.now() < expiresAt.value - TOKEN_EXPIRY_BUFFER
    })

    const isTokenExpiringSoon = computed(() => {
        if (!expiresAt.value) return false
        const timeUntilExpiry = expiresAt.value - Date.now()
        return timeUntilExpiry < 5 * 60 * 1000 // 5 minutes
    })

    /**
     * Securely store auth state
     */
    const persistAuthState = () => {
        if (import.meta.client) {
            const state: Partial<AuthState> = {
                user: user.value,
                token: token.value,
                refreshToken: refreshToken.value,
                expiresAt: expiresAt.value,
            }
            // Use sessionStorage for sensitive data in production
            // localStorage for demo purposes
            try {
                localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state))
            } catch (e) {
                console.error('Failed to persist auth state:', e)
            }
        }
    }

    /**
     * Restore auth state from storage
     */
    const restoreAuthState = (): boolean => {
        if (import.meta.client) {
            try {
                const stored = localStorage.getItem(AUTH_STORAGE_KEY)
                if (stored) {
                    const state = JSON.parse(stored) as AuthState

                    // Validate stored state
                    if (state.expiresAt && Date.now() < state.expiresAt - TOKEN_EXPIRY_BUFFER) {
                        user.value = state.user
                        token.value = state.token
                        refreshToken.value = state.refreshToken
                        expiresAt.value = state.expiresAt
                        return true
                    } else {
                        // Token expired, clear storage
                        clearAuthState()
                    }
                }
            } catch (e) {
                console.error('Failed to restore auth state:', e)
                clearAuthState()
            }
        }
        return false
    }

    /**
     * Clear all auth state
     */
    const clearAuthState = () => {
        user.value = null
        token.value = null
        refreshToken.value = null
        expiresAt.value = null
        error.value = null

        if (import.meta.client) {
            try {
                localStorage.removeItem(AUTH_STORAGE_KEY)
            } catch (e) {
                console.error('Failed to clear auth storage:', e)
            }
        }
    }

    /**
     * Login with credentials
     */
    const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
        loading.value = true
        error.value = null

        try {
            // Input validation
            if (!email || !password) {
                throw new Error('Email et mot de passe requis')
            }

            // Email format validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            if (!emailRegex.test(email)) {
                throw new Error('Format d\'email invalide')
            }

            const response = await $fetch('/api/auth/login', {
                method: 'POST',
                body: { email, password },
            })

            if (response.success && response.user && response.token) {
                user.value = response.user
                token.value = response.token
                refreshToken.value = response.refreshToken || null
                expiresAt.value = Date.now() + (response.expiresIn || 3600) * 1000

                persistAuthState()

                return { success: true }
            }

            throw new Error(response.message || 'Échec de la connexion')
        } catch (e: any) {
            const errorMessage = e.message || 'Une erreur est survenue'
            error.value = errorMessage
            return { success: false, error: errorMessage }
        } finally {
            loading.value = false
        }
    }

    /**
     * Logout and clear session
     */
    const logout = async (): Promise<void> => {
        loading.value = true

        try {
            // Notify backend of logout (optional, for token invalidation)
            if (token.value) {
                await $fetch('/api/auth/logout', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token.value}`,
                    },
                }).catch(() => {
                    // Ignore logout API errors, still clear local state
                })
            }
        } finally {
            clearAuthState()
            loading.value = false

            // Redirect to login
            const router = useRouter()
            router.push('/login')
        }
    }

    /**
     * Refresh token if needed
     */
    const refreshAuthToken = async (): Promise<boolean> => {
        if (!refreshToken.value) return false

        try {
            const response = await $fetch('/api/auth/refresh', {
                method: 'POST',
                body: { refreshToken: refreshToken.value },
            })

            if (response.success && response.token) {
                token.value = response.token
                expiresAt.value = Date.now() + (response.expiresIn || 3600) * 1000
                persistAuthState()
                return true
            }
        } catch (e) {
            console.error('Token refresh failed:', e)
        }

        return false
    }

    /**
     * Get authorization header for API requests
     */
    const getAuthHeader = (): Record<string, string> => {
        if (!token.value) return {}
        return { Authorization: `Bearer ${token.value}` }
    }

    /**
     * Check if user has required role
     */
    const hasRole = (requiredRole: string | string[]): boolean => {
        if (!user.value) return false

        const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
        return roles.includes(user.value.role)
    }

    // Auto-restore on client mount
    if (import.meta.client) {
        onMounted(() => {
            restoreAuthState()
        })
    }

    return {
        // State
        user: readonly(user),
        token: readonly(token),
        loading: readonly(loading),
        error: readonly(error),

        // Computed
        isAuthenticated,
        isTokenExpiringSoon,

        // Methods
        login,
        logout,
        refreshAuthToken,
        restoreAuthState,
        getAuthHeader,
        hasRole,
    }
}
