/**
 * API Composable
 * Centralized API client with error handling and auth
 */

import { apiConfig } from '~/config/api'

interface ApiOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    body?: any
    query?: Record<string, any>
    headers?: Record<string, string>
    requiresAuth?: boolean
}

interface ApiError {
    code: string
    message: string
    status: number
}

export const useApi = () => {
    const { token, isAuthenticated, getAuthHeader, refreshAuthToken, isTokenExpiringSoon } = useAuth()
    const router = useRouter()

    /**
     * Make an authenticated API request
     */
    const request = async <T>(
        endpoint: string,
        options: ApiOptions = {}
    ): Promise<T> => {
        const {
            method = 'GET',
            body,
            query,
            headers = {},
            requiresAuth = true,
        } = options

        // Check authentication if required
        if (requiresAuth && !isAuthenticated.value) {
            router.push('/login')
            throw new Error('Authentication required')
        }

        // Refresh token if expiring soon
        if (requiresAuth && isTokenExpiringSoon.value) {
            await refreshAuthToken()
        }

        // Build request headers
        const requestHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
            ...headers,
        }

        if (requiresAuth) {
            Object.assign(requestHeaders, getAuthHeader())
        }

        try {
            const response = await $fetch<T>(endpoint, {
                method,
                body,
                query,
                headers: requestHeaders,
                timeout: apiConfig.timeout,
            })

            return response
        } catch (error: any) {
            // Handle specific error cases
            if (error.status === 401) {
                // Unauthorized - redirect to login
                router.push('/login')
                throw new Error('Session expirée, veuillez vous reconnecter')
            }

            if (error.status === 403) {
                throw new Error('Accès non autorisé')
            }

            if (error.status === 404) {
                throw new Error('Ressource introuvable')
            }

            if (error.status >= 500) {
                throw new Error('Erreur serveur, veuillez réessayer')
            }

            // Re-throw with message
            throw new Error(error.message || 'Une erreur est survenue')
        }
    }

    /**
     * GET request helper
     */
    const get = <T>(endpoint: string, query?: Record<string, any>): Promise<T> => {
        return request<T>(endpoint, { method: 'GET', query })
    }

    /**
     * POST request helper
     */
    const post = <T>(endpoint: string, body: any): Promise<T> => {
        return request<T>(endpoint, { method: 'POST', body })
    }

    /**
     * PUT request helper
     */
    const put = <T>(endpoint: string, body: any): Promise<T> => {
        return request<T>(endpoint, { method: 'PUT', body })
    }

    /**
     * DELETE request helper
     */
    const del = <T>(endpoint: string): Promise<T> => {
        return request<T>(endpoint, { method: 'DELETE' })
    }

    return {
        request,
        get,
        post,
        put,
        del,
    }
}
