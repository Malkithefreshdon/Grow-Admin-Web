import type { User, AuthState } from '~/types/grow'

const authState = ref<AuthState>({
    user: null,
    isAuthenticated: false,
    token: null,
})

export function useAuth() {
    const router = useRouter()

    const login = async (email: string, password: string) => {
        try {
            const response = await $fetch('/api/auth/login', {
                method: 'POST',
                body: { email, password },
            })

            if (response.success) {
                authState.value = {
                    user: response.user as User,
                    isAuthenticated: true,
                    token: response.token,
                }

                // Store in localStorage for persistence
                if (import.meta.client) {
                    localStorage.setItem('grow-auth', JSON.stringify(authState.value))
                }

                return { success: true }
            }

            return { success: false, error: 'Échec de la connexion' }
        } catch (error: any) {
            return { success: false, error: error.message || 'Erreur de connexion' }
        }
    }

    const logout = () => {
        authState.value = {
            user: null,
            isAuthenticated: false,
            token: null,
        }

        if (import.meta.client) {
            localStorage.removeItem('grow-auth')
        }

        router.push('/login')
    }

    const checkAuth = () => {
        if (import.meta.client) {
            const stored = localStorage.getItem('grow-auth')
            if (stored) {
                try {
                    authState.value = JSON.parse(stored)
                } catch {
                    // Invalid stored data
                    localStorage.removeItem('grow-auth')
                }
            }
        }
        return authState.value.isAuthenticated
    }

    // Initialize on client side
    if (import.meta.client) {
        checkAuth()
    }

    return {
        user: computed(() => authState.value.user),
        isAuthenticated: computed(() => authState.value.isAuthenticated),
        token: computed(() => authState.value.token),
        login,
        logout,
        checkAuth,
    }
}
